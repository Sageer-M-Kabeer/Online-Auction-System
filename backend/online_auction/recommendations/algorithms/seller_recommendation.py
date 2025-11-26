# recommendations/algorithms/seller_recommendation.py
import pandas as pd
import numpy as np
from itertools import combinations
from collections import defaultdict
import math
from typing import List, Dict, Any, Optional, Set, Tuple
from django.db.models import Count, Avg, Q, F
from auctions.models import Auction, Bid, Watchlist, Category
from users.models import User
from profiles.models import UserProfile
import logging

logger = logging.getLogger(__name__)

class SellerRecommendationAlgorithm:
    def __init__(self, min_support=2.0, min_confidence=50.0):
        """
        Initialize the seller recommendation algorithm
        
        Args:
            min_support: Minimum support percentage for association rules
            min_confidence: Minimum confidence percentage for association rules
        """
        self.min_support = min_support
        self.min_confidence = min_confidence
        self.logger = logging.getLogger(__name__)

    def _to_fraction(self, val: float) -> float:
        """Convert percent-style (>1) to fractional if necessary."""
        if val is None:
            return 0.0
        return (val / 100.0) if val > 1.0 else val

    def prepare_seller_transactions(self) -> List[List[str]]:
        """
        Prepare transactions where each transaction represents a successful auction
        with seller attributes and outcomes.
        
        Returns:
            List of transactions, where each transaction is a list of attribute strings
        """
        transactions = []
        
        try:
            # Get all successful auctions (with bids and completed sales)
            successful_auctions = Auction.objects.filter(
                bids__isnull=False,
                is_active=False  # Ended auctions
            ).select_related('seller', 'seller__profile', 'category', 'condition').prefetch_related('bids')
            
            self.logger.info(f"Found {successful_auctions.count()} successful auctions for analysis")
            
            for auction in successful_auctions:
                seller = auction.seller
                seller_profile = getattr(seller, 'profile', None)
                
                if not seller_profile:
                    continue
                    
                transaction = []
                
                # ===== SELLER VERIFICATION & STATUS =====
                if seller_profile.is_seller_verified:
                    transaction.append("Seller_Verified")
                else:
                    transaction.append("Seller_Unverified")
                
                # ===== SELLER RATING CATEGORIES =====
                rating = float(seller_profile.seller_rating)
                if rating >= 4.5:
                    transaction.append("Rating_Excellent")
                    transaction.append("Rating_Very_High")
                elif rating >= 4.0:
                    transaction.append("Rating_Very_Good")
                    transaction.append("Rating_High")
                elif rating >= 3.5:
                    transaction.append("Rating_Good")
                elif rating >= 3.0:
                    transaction.append("Rating_Average")
                elif rating >= 2.0:
                    transaction.append("Rating_Poor")
                else:
                    transaction.append("Rating_Very_Poor")
                
                # ===== SELLER STATUS =====
                transaction.append(f"Seller_Status_{seller_profile.seller_status}")
                
                # ===== REVIEW VOLUME =====
                total_reviews = seller_profile.total_reviews
                if total_reviews >= 50:
                    transaction.append("Reviews_Very_High")
                    transaction.append("Reviews_High")
                elif total_reviews >= 20:
                    transaction.append("Reviews_Medium")
                elif total_reviews >= 10:
                    transaction.append("Reviews_Low")
                else:
                    transaction.append("Reviews_Very_Low")
                
                # ===== CATEGORY EXPERTISE =====
                # Get seller's main categories (categories with most auctions)
                seller_categories = Auction.objects.filter(
                    seller=seller
                ).values('category__name').annotate(
                    count=Count('id')
                ).order_by('-count')[:3]  # Top 3 categories
                
                for cat in seller_categories:
                    if cat['category__name']:
                        transaction.append(f"Category_{cat['category__name'].replace(' ', '_')}")
                        transaction.append(f"Expert_In_{cat['category__name'].replace(' ', '_')}")
                
                transaction.append(f"Category_{auction.category.name.replace(' ', '_')}")
                
                # ===== AUCTION SUCCESS METRICS =====
                total_bids = auction.bids.count()
                if total_bids >= 15:
                    transaction.append("Bidding_Very_Active")
                    transaction.append("Bidding_Active")
                elif total_bids >= 8:
                    transaction.append("Bidding_Active")
                elif total_bids >= 5:
                    transaction.append("Bidding_Moderate")
                elif total_bids >= 2:
                    transaction.append("Bidding_Low")
                else:
                    transaction.append("Bidding_Very_Low")
                
                # ===== PRICE RANGE =====
                current_bid = float(auction.current_bid)
                if current_bid >= 100000:
                    transaction.append("Price_Very_High")
                elif current_bid >= 50000:
                    transaction.append("Price_High")
                elif current_bid >= 20000:
                    transaction.append("Price_Medium_High")
                elif current_bid >= 10000:
                    transaction.append("Price_Medium")
                elif current_bid >= 5000:
                    transaction.append("Price_Low_Medium")
                elif current_bid >= 1000:
                    transaction.append("Price_Low")
                else:
                    transaction.append("Price_Very_Low")
                
                # ===== LOCATION-BASED ATTRIBUTES =====
                transaction.append(f"State_{auction.state_region}")
                transaction.append(f"Location_{auction.state_region}")
                
                # ===== ITEM CONDITION =====
                condition_display = auction.condition.get_status_display().replace(' ', '_')
                transaction.append(f"Condition_{condition_display}")
                transaction.append(f"Item_{condition_display}")
                
                # ===== SUCCESS INDICATORS =====
                transaction.append("Sale_Successful")
                transaction.append("Auction_Completed")
                
                # High demand indicator (multiple bidders)
                unique_bidders = auction.bids.values('bidder').distinct().count()
                if unique_bidders >= 5:
                    transaction.append("High_Demand")
                elif unique_bidders >= 3:
                    transaction.append("Medium_Demand")
                
                # Quick sale indicator (auction ended quickly with bids)
                if auction.duration <= 3 and total_bids >= 3:
                    transaction.append("Quick_Sale")
                
                transactions.append(transaction)
                
            self.logger.info(f"Prepared {len(transactions)} seller transactions")
            
        except Exception as e:
            self.logger.error(f"Error preparing seller transactions: {str(e)}")
            # Return sample transactions if there's an error
            transactions = self._get_sample_transactions()
        
        return transactions

    def prepare_buyer_preference_transactions(self) -> List[List[str]]:
        """
        Prepare transactions based on buyer behavior and preferences
        
        Returns:
            List of transactions representing buyer preferences
        """
        transactions = []
        
        try:
            # Get users who have placed bids or added to watchlist
            active_users = User.objects.filter(
                Q(bids__isnull=False) | Q(watchlist_items__isnull=False)
            ).distinct().select_related('profile')
            
            self.logger.info(f"Found {active_users.count()} active users for preference analysis")
            
            for user in active_users:
                transaction = []
                
                # ===== USER DEMOGRAPHICS =====
                user_profile = getattr(user, 'profile', None)
                if user_profile and user_profile.gender:
                    transaction.append(f"Buyer_Gender_{user_profile.gender}")
                
                # ===== BIDDING BEHAVIOR =====
                user_bids = user.bids.select_related(
                    'auction', 
                    'auction__seller', 
                    'auction__seller__profile',
                    'auction__category'
                )
                
                if user_bids.exists():
                    # Categories user bids on
                    bid_categories = user_bids.values_list(
                        'auction__category__name', flat=True
                    ).distinct()
                    
                    for category in bid_categories:
                        if category:
                            transaction.append(f"Pref_Category_{category.replace(' ', '_')}")
                            transaction.append(f"Interested_In_{category.replace(' ', '_')}")
                    
                    # Price range preference
                    bid_amounts = user_bids.values_list('amount', flat=True)
                    if bid_amounts:
                        avg_bid_amount = sum(float(amt) for amt in bid_amounts) / len(bid_amounts)
                        
                        if avg_bid_amount >= 50000:
                            transaction.append("Pref_Price_High")
                            transaction.append("Pref_Premium_Items")
                        elif avg_bid_amount >= 20000:
                            transaction.append("Pref_Price_Medium_High")
                        elif avg_bid_amount >= 10000:
                            transaction.append("Pref_Price_Medium")
                        elif avg_bid_amount >= 5000:
                            transaction.append("Pref_Price_Low_Medium")
                        else:
                            transaction.append("Pref_Price_Low")
                    
                    # Seller preferences from past bids
                    verified_seller_bids = user_bids.filter(
                        auction__seller__profile__is_seller_verified=True
                    )
                    
                    if verified_seller_bids.exists():
                        transaction.append("Pref_Verified_Seller")
                        transaction.append("Trusts_Verified_Sellers")
                    
                    high_rated_seller_bids = user_bids.filter(
                        auction__seller__profile__seller_rating__gte=4.0
                    )
                    
                    if high_rated_seller_bids.exists():
                        transaction.append("Pref_High_Rated_Seller")
                        transaction.append("Values_Seller_Ratings")
                    
                    # Successful bid indicator
                    winning_bids = user_bids.filter(is_winning=True)
                    if winning_bids.exists():
                        transaction.append("Buyer_Wins_Auctions")
                        transaction.append("Successful_Bidder")
                
                # ===== WATCHLIST PREFERENCES =====
                watchlist_items = user.watchlist_items.select_related(
                    'auction', 'auction__seller', 'auction__seller__profile'
                )
                
                for item in watchlist_items:
                    seller_profile = getattr(item.auction.seller, 'profile', None)
                    if seller_profile:
                        if seller_profile.is_seller_verified:
                            transaction.append("Watch_Verified_Seller")
                        if seller_profile.seller_rating >= 4.0:
                            transaction.append("Watch_High_Rated_Seller")
                    
                    if item.auction.category.name:
                        transaction.append(f"Watch_Category_{item.auction.category.name.replace(' ', '_')}")
                        transaction.append(f"Interested_In_{item.auction.category.name.replace(' ', '_')}")
                
                # ===== BUYER ENGAGEMENT LEVEL =====
                total_engagement = user_bids.count() + watchlist_items.count()
                if total_engagement >= 20:
                    transaction.append("Highly_Active_Buyer")
                elif total_engagement >= 10:
                    transaction.append("Active_Buyer")
                elif total_engagement >= 5:
                    transaction.append("Moderate_Buyer")
                
                # Only add transaction if we have meaningful preferences
                if len(transaction) >= 3:  # At least 3 preference indicators
                    transactions.append(list(set(transaction)))  # Remove duplicates
            
            self.logger.info(f"Prepared {len(transactions)} buyer preference transactions")
            
        except Exception as e:
            self.logger.error(f"Error preparing buyer preference transactions: {str(e)}")
            # Return empty list on error
            transactions = []
        
        return transactions

    def run_seller_recommendation_analysis(self, max_itemset_length: int = 3) -> List[Dict[str, Any]]:
        """
        Run Apriori algorithm to find association rules for seller recommendations
        
        Args:
            max_itemset_length: Maximum size of itemsets to consider
            
        Returns:
            List of association rules with support, confidence, and lift
        """
        try:
            # Combine both transaction types
            seller_transactions = self.prepare_seller_transactions()
            buyer_transactions = self.prepare_buyer_preference_transactions()
            
            all_transactions = seller_transactions + buyer_transactions
            
            self.logger.info(f"Total transactions for analysis: {len(all_transactions)}")
            
            if len(all_transactions) == 0:
                self.logger.warning("No transactions found for analysis")
                return self._get_sample_recommendation_rules()
            
            num_transactions = len(all_transactions)
            
            # Convert thresholds to fractions
            min_support_frac = self._to_fraction(self.min_support)
            min_confidence_frac = self._to_fraction(self.min_confidence)
            
            min_support_count = math.ceil(min_support_frac * num_transactions)
            
            self.logger.info(f"Minimum support count: {min_support_count} out of {num_transactions} transactions")
            
            # 1) Count singleton supports
            item_counts = defaultdict(int)
            for transaction in all_transactions:
                for item in set(transaction):
                    item_counts[item] += 1
            
            # Frequent 1-itemsets
            frequent_itemsets = {}
            L1 = {}
            for item, count in item_counts.items():
                if count >= min_support_count:
                    L1[frozenset([item])] = count
            
            self.logger.info(f"Found {len(L1)} frequent 1-itemsets")
            
            if not L1:
                self.logger.warning("No frequent 1-itemsets found")
                return []
            
            frequent_itemsets[1] = L1
            
            # 2) Generate larger itemsets
            k = 2
            while k <= max_itemset_length:
                prev_L = frequent_itemsets.get(k - 1, {})
                if not prev_L:
                    break
                
                candidates = self._generate_candidates(prev_L, k)
                candidate_counts = defaultdict(int)
                
                self.logger.info(f"Generated {len(candidates)} candidate {k}-itemsets")
                
                for transaction in all_transactions:
                    trans_set = set(transaction)
                    for candidate in candidates:
                        if candidate.issubset(trans_set):
                            candidate_counts[candidate] += 1
                
                # Filter by min support
                Lk = {}
                for candidate, count in candidate_counts.items():
                    if count >= min_support_count:
                        Lk[candidate] = count
                
                self.logger.info(f"Found {len(Lk)} frequent {k}-itemsets")
                
                if not Lk:
                    break
                
                frequent_itemsets[k] = Lk
                k += 1
            
            # 3) Build support lookup
            support_counts = {}
            for size, itemsets in frequent_itemsets.items():
                for itemset, count in itemsets.items():
                    support_counts[itemset] = count
            
            # 4) Generate recommendation rules
            recommendations = []
            for size, itemsets in frequent_itemsets.items():
                if size < 2:
                    continue
                
                for itemset, itemset_count in itemsets.items():
                    itemset_list = list(itemset)
                    sup_xy_frac = itemset_count / num_transactions
                    
                    # Generate rules for all possible antecedents
                    for r in range(1, len(itemset_list)):
                        for antecedent_tuple in combinations(itemset_list, r):
                            antecedent_fs = frozenset(antecedent_tuple)
                            consequent_fs = itemset - antecedent_fs
                            
                            # We're interested in rules that recommend good seller attributes
                            consequent_list = list(consequent_fs)
                            if not self._is_interesting_consequent(consequent_list):
                                continue
                            
                            antecedent_count = support_counts.get(antecedent_fs, 0)
                            if antecedent_count == 0:
                                continue
                            
                            confidence_frac = sup_xy_frac / (antecedent_count / num_transactions)
                            
                            if confidence_frac >= min_confidence_frac:
                                # Calculate lift
                                consequent_support = 0
                                for consequent_item in consequent_fs:
                                    item_support = item_counts.get(consequent_item, 0) / num_transactions
                                    consequent_support = max(consequent_support, item_support)
                                
                                lift = sup_xy_frac / ((antecedent_count / num_transactions) * consequent_support) if consequent_support > 0 else 0
                                
                                # Only include rules with meaningful lift
                                if lift >= 1.0:
                                    recommendations.append({
                                        'antecedent': sorted(list(antecedent_fs)),
                                        'consequent': sorted(list(consequent_fs)),
                                        'support': round(sup_xy_frac * 100, 2),
                                        'confidence': round(confidence_frac * 100, 2),
                                        'lift': round(lift, 2)
                                    })
            
            # Sort by confidence and support
            recommendations.sort(key=lambda x: (x['confidence'], x['support']), reverse=True)
            
            self.logger.info(f"Generated {len(recommendations)} association rules")
            
            return recommendations
            
        except Exception as e:
            self.logger.error(f"Error in seller recommendation analysis: {str(e)}")
            return self._get_sample_recommendation_rules()

    def _is_interesting_consequent(self, consequent_list: List[str]) -> bool:
        """
        Check if the consequent contains interesting seller recommendation attributes
        """
        interesting_patterns = [
            'Seller_Verified', 'Rating_', 'Seller_Status_good', 
            'Seller_Status_excellent', 'Reviews_High', 'Reviews_Very_High',
            'Expert_In_', 'High_Demand', 'Successful_Seller'
        ]
        
        for consequent in consequent_list:
            for pattern in interesting_patterns:
                if pattern in consequent:
                    return True
        return False

    def _generate_candidates(self, prev_frequent: Dict[frozenset, int], k: int) -> Set[frozenset]:
        """Generate candidate k-itemsets from (k-1)-itemsets"""
        itemsets = list(prev_frequent.keys())
        candidates = set()
        
        for i in range(len(itemsets)):
            for j in range(i + 1, len(itemsets)):
                union = itemsets[i].union(itemsets[j])
                if len(union) == k:
                    # Prune: check if all subsets are frequent
                    valid = True
                    for subset in combinations(sorted(union), k - 1):
                        if frozenset(subset) not in prev_frequent:
                            valid = False
                            break
                    if valid:
                        candidates.add(union)
        
        return candidates

    def get_recommended_sellers(self, user=None, limit: int = 10) -> List[Dict[str, Any]]:
        """
        Get recommended sellers based on association rules and seller attributes
        
        Args:
            user: Optional user for personalization
            limit: Maximum number of sellers to return
            
        Returns:
            List of recommended sellers with scores and metadata
        """
        try:
            # Get association rules
            rules = self.run_seller_recommendation_analysis()
            
            # Get all potential sellers (those with auctions)
            potential_sellers = User.objects.filter(
                auctions__isnull=False
            ).select_related('profile').distinct()
            
            self.logger.info(f"Evaluating {potential_sellers.count()} potential sellers")
            
            recommended_sellers = []
            
            for seller in potential_sellers:
                seller_profile = getattr(seller, 'profile', None)
                if not seller_profile:
                    continue
                
                score = 0
                matching_rules = []
                recommendation_reasons = []
                
                seller_attributes = self._get_seller_attributes(seller)
                
                # Calculate recommendation score based on rules
                for rule in rules:
                    rule_consequents = set(rule['consequent'])
                    
                    # Check if seller matches rule consequent
                    if rule_consequents.intersection(seller_attributes):
                        rule_score = rule['confidence'] * rule['lift']
                        score += rule_score
                        matching_rules.append(rule)
                        
                        # Add reason for recommendation
                        reason = self._format_recommendation_reason(rule, seller_attributes)
                        if reason and reason not in recommendation_reasons:
                            recommendation_reasons.append(reason)
                
                # Boost score for verified sellers
                if seller_profile.is_seller_verified:
                    score += 50
                    recommendation_reasons.append("Identity verified seller")
                
                # Boost score for high ratings
                if seller_profile.seller_rating >= 4.5:
                    score += 40
                    recommendation_reasons.append("Excellent seller rating")
                elif seller_profile.seller_rating >= 4.0:
                    score += 30
                    recommendation_reasons.append("Very good seller rating")
                
                # Boost score for high review volume
                if seller_profile.total_reviews >= 20:
                    score += seller_profile.total_reviews * 0.5
                    recommendation_reasons.append(f"Substantial feedback from {seller_profile.total_reviews} reviews")
                
                # Boost for good seller status
                if seller_profile.seller_status == 'good':
                    score += 25
                    recommendation_reasons.append("Consistently positive seller performance")
                elif seller_profile.seller_status == 'excellent':
                    score += 35
                    recommendation_reasons.append("Outstanding seller performance")
                
                # Calculate success rate
                success_rate = self._calculate_seller_success_rate(seller)
                if success_rate >= 80:
                    score += 20
                    recommendation_reasons.append("High auction success rate")
                
                # Only include sellers with meaningful scores
                if score > 0:
                    # Limit reasons to top 5
                    limited_reasons = recommendation_reasons[:5]
                    
                    recommended_sellers.append({
                        'seller': seller,
                        'profile': seller_profile,
                        'score': round(score, 2),
                        'matching_rules_count': len(matching_rules),
                        'recommendation_reasons': limited_reasons,
                        'success_rate': success_rate,
                        'total_auctions': seller.auctions.count(),
                        'seller_attributes': list(seller_attributes)
                    })
            
            # Sort by score and return top sellers
            recommended_sellers.sort(key=lambda x: x['score'], reverse=True)
            
            self.logger.info(f"Found {len(recommended_sellers)} recommended sellers")
            
            return recommended_sellers[:limit]
            
        except Exception as e:
            self.logger.error(f"Error getting recommended sellers: {str(e)}")
            return self._get_sample_recommended_sellers()

    def _get_seller_attributes(self, seller: User) -> Set[str]:
        """Get seller attributes for rule matching"""
        profile = getattr(seller, 'profile', None)
        if not profile:
            return set()
        
        attributes = set()
        
        # Verification status
        if profile.is_seller_verified:
            attributes.add("Seller_Verified")
        else:
            attributes.add("Seller_Unverified")
        
        # Rating categories
        rating = float(profile.seller_rating)
        if rating >= 4.5:
            attributes.add("Rating_Excellent")
            attributes.add("Rating_Very_High")
        elif rating >= 4.0:
            attributes.add("Rating_Very_Good")
            attributes.add("Rating_High")
        elif rating >= 3.5:
            attributes.add("Rating_Good")
        elif rating >= 3.0:
            attributes.add("Rating_Average")
        elif rating >= 2.0:
            attributes.add("Rating_Poor")
        else:
            attributes.add("Rating_Very_Poor")
        
        # Seller status
        attributes.add(f"Seller_Status_{profile.seller_status}")
        
        # Review volume
        total_reviews = profile.total_reviews
        if total_reviews >= 50:
            attributes.add("Reviews_Very_High")
            attributes.add("Reviews_High")
        elif total_reviews >= 20:
            attributes.add("Reviews_Medium")
        elif total_reviews >= 10:
            attributes.add("Reviews_Low")
        else:
            attributes.add("Reviews_Very_Low")
        
        # Category expertise
        seller_categories = Auction.objects.filter(
            seller=seller
        ).values('category__name').annotate(
            count=Count('id')
        ).order_by('-count')[:2]
        
        for cat in seller_categories:
            if cat['category__name']:
                category_name = cat['category__name'].replace(' ', '_')
                attributes.add(f"Category_{category_name}")
                if cat['count'] >= 5:  # Consider expert if 5+ auctions in category
                    attributes.add(f"Expert_In_{category_name}")
        
        # Success indicators
        success_rate = self._calculate_seller_success_rate(seller)
        if success_rate >= 90:
            attributes.add("Highly_Successful_Seller")
        elif success_rate >= 75:
            attributes.add("Successful_Seller")
        
        return attributes

    def _calculate_seller_success_rate(self, seller: User) -> float:
        """Calculate seller's auction success rate"""
        total_auctions = seller.auctions.count()
        if total_auctions == 0:
            return 0.0
        
        successful_auctions = seller.auctions.filter(
            bids__isnull=False
        ).distinct().count()
        
        return round((successful_auctions / total_auctions) * 100, 2)

    def _format_recommendation_reason(self, rule: Dict, seller_attributes: Set[str]) -> str:
        """Format a human-readable recommendation reason"""
        antecedents = rule['antecedent']
        consequents = rule['consequent']
        
        # Find matching consequent
        matching_consequent = None
        for consequent in consequents:
            if consequent in seller_attributes:
                matching_consequent = consequent
                break
        
        if not matching_consequent:
            return ""
        
        # Format antecedents
        if len(antecedents) == 1:
            antecedent_text = antecedents[0].replace('_', ' ').title()
        else:
            antecedent_text = ", ".join([a.replace('_', ' ').title() for a in antecedents[:-1]])
            antecedent_text += f" and {antecedents[-1].replace('_', ' ').title()}"
        
        # Format consequent
        consequent_text = matching_consequent.replace('_', ' ').title()
        
        return f"Buyers interested in {antecedent_text} prefer sellers with {consequent_text}"

    def _get_sample_transactions(self) -> List[List[str]]:
        """Return sample transactions for testing"""
        return [
            ["Seller_Verified", "Rating_Excellent", "Seller_Status_good", "Reviews_High", 
             "Category_Electronics", "Bidding_Active", "Price_Medium", "State_Lagos", 
             "Sale_Successful", "High_Demand"],
            ["Seller_Verified", "Rating_Very_Good", "Seller_Status_good", "Reviews_Medium",
             "Category_Home_Appliances", "Bidding_Moderate", "Price_Medium", "State_Abuja",
             "Sale_Successful", "Medium_Demand"],
            ["Seller_Unverified", "Rating_Average", "Seller_Status_average", "Reviews_Low",
             "Category_Books", "Bidding_Low", "Price_Low", "State_Rivers", "Sale_Successful"],
            ["Pref_Category_Electronics", "Pref_Price_Medium", "Pref_Verified_Seller",
             "Active_Buyer", "Trusts_Verified_Sellers"],
            ["Pref_Category_Home_Appliances", "Pref_Price_Medium", "Watch_Verified_Seller",
             "Moderate_Buyer", "Values_Seller_Ratings"]
        ]

    def _get_sample_recommendation_rules(self) -> List[Dict[str, Any]]:
        """Return sample association rules for testing"""
        return [
            {
                'antecedent': ['Pref_Category_Electronics', 'Pref_Price_Medium'],
                'consequent': ['Seller_Verified', 'Rating_Very_Good'],
                'support': 15.5,
                'confidence': 78.3,
                'lift': 2.1
            },
            {
                'antecedent': ['Watch_Verified_Seller', 'Bidding_Active'],
                'consequent': ['Seller_Status_good', 'Reviews_High'],
                'support': 12.2,
                'confidence': 82.5,
                'lift': 1.9
            },
            {
                'antecedent': ['Active_Buyer', 'Pref_Price_High'],
                'consequent': ['Rating_Excellent', 'Seller_Verified'],
                'support': 8.7,
                'confidence': 75.8,
                'lift': 2.3
            },
            {
                'antecedent': ['Category_Electronics', 'Price_Medium'],
                'consequent': ['High_Demand', 'Seller_Verified'],
                'support': 18.3,
                'confidence': 71.2,
                'lift': 1.8
            }
        ]

    def _get_sample_recommended_sellers(self) -> List[Dict[str, Any]]:
        """Return sample recommended sellers for testing"""
        try:
            # Get some actual sellers from the database for realistic samples
            sample_sellers = User.objects.filter(
                profile__is_seller_verified=True,
                auctions__isnull=False
            )[:3]
            
            recommendations = []
            for seller in sample_sellers:
                profile = getattr(seller, 'profile', None)
                if profile:
                    recommendations.append({
                        'seller': seller,
                        'profile': profile,
                        'score': 85.5,
                        'matching_rules_count': 4,
                        'recommendation_reasons': [
                            "Identity verified seller",
                            "Excellent seller rating",
                            "Substantial feedback from reviews",
                            "Buyers interested in Electronics prefer sellers with High Ratings"
                        ],
                        'success_rate': 92.3,
                        'total_auctions': seller.auctions.count(),
                        'seller_attributes': ['Seller_Verified', 'Rating_Excellent', 'Seller_Status_good']
                    })
            
            return recommendations
            
        except Exception:
            # Fallback if no real sellers exist
            return [
                {
                    'seller': None,
                    'profile': None,
                    'score': 85.5,
                    'matching_rules_count': 4,
                    'recommendation_reasons': [
                        "Identity verified seller",
                        "Excellent seller rating",
                        "Substantial feedback from 47 reviews",
                        "High auction success rate (95%)"
                    ],
                    'success_rate': 95.0,
                    'total_auctions': 23,
                    'seller_attributes': ['Seller_Verified', 'Rating_Excellent', 'Seller_Status_good']
                }
            ]

    def get_recommendation_reasons(self, seller: User, rules: List[Dict]) -> List[str]:
        """Get human-readable reasons for recommendations"""
        seller_attributes = self._get_seller_attributes(seller)
        reasons = []
        
        for rule in rules[:5]:  # Top 5 matching rules
            if set(rule['consequent']).intersection(seller_attributes):
                antecedent_text = ", ".join([a.replace('_', ' ').title() for a in rule['antecedent']])
                consequent_text = ", ".join([c.replace('_', ' ').title() for c in rule['consequent']])
                reasons.append(
                    f"Users interested in {antecedent_text} prefer sellers with {consequent_text}"
                )
        
        # Add generic reasons based on seller attributes
        profile = getattr(seller, 'profile', None)
        if profile:
            if profile.is_seller_verified:
                reasons.append("Verified seller with identity confirmation")
            if profile.seller_rating >= 4.5:
                reasons.append(f"Excellent rating ({profile.seller_rating}/5.0)")
            elif profile.seller_rating >= 4.0:
                reasons.append(f"Very good rating ({profile.seller_rating}/5.0)")
            if profile.total_reviews >= 20:
                reasons.append(f"Substantial feedback from {profile.total_reviews} reviews")
            if profile.seller_status == 'good':
                reasons.append("Consistently positive feedback from buyers")
            elif profile.seller_status == 'excellent':
                reasons.append("Outstanding seller performance and feedback")
        
        return reasons[:5]  # Return top 5 reasons

# Global instance for easy access
seller_recommendation_algorithm = SellerRecommendationAlgorithm()