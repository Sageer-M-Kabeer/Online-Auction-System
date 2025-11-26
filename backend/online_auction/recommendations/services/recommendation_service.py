import logging
from django.core.cache import cache
from typing import List, Dict, Any
from auctions.models import Auction
from users.models import User

logger = logging.getLogger(__name__)

class EnhancedRecommendationService:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def get_enhanced_recommendations(self, user=None, location="Yobe", limit=20):
        """Get enhanced recommendations using generated rules"""
        try:
            # Get cached rules
            rules = cache.get('enhanced_association_rules')
            
            if not rules:
                from .rule_generation import EnhancedRuleGeneration
                rule_generator = EnhancedRuleGeneration()
                rules = rule_generator.generate_comprehensive_rules()
                cache.set('enhanced_association_rules', rules, 86400)
            
            # Score auctions based on rules
            scored_auctions = self._score_auctions_with_rules(rules, location, limit)
            
            return scored_auctions
            
        except Exception as e:
            self.logger.error(f"Error in enhanced recommendations: {str(e)}")
            return []
    
    def _score_auctions_with_rules(self, rules: List[Dict[str, Any]], location: str, limit: int):
        """Score auctions based on how well they match the rules"""
        
        try:
            active_auctions = Auction.objects.filter(
                is_active=True
            ).select_related(
                'seller', 'seller__profile', 'category', 'condition'
            ).prefetch_related('bids', 'photos')[:50]  # Limit for performance
            
            scored_items = []
            
            for auction in active_auctions:
                auction_features = self._extract_auction_features(auction, location)
                score = 0
                matching_rules = []
                
                # Check each rule
                for rule in rules[:50]:  # Check top 50 rules for performance
                    if self._matches_rule(auction_features, rule):
                        rule_score = rule['confidence'] * rule['lift']
                        score += rule_score
                        matching_rules.append(rule)
                
                # Add base scores
                score += self._calculate_base_score(auction)
                
                if score > 0:
                    scored_items.append({
                        'auction': auction,
                        'score': score,
                        'matching_rules_count': len(matching_rules),
                        'matching_rules': matching_rules[:3],  # Top 3 matching rules
                        'recommendation_reasons': self._generate_recommendation_reasons(matching_rules),
                        'risk_flags': self._assess_risks(auction)
                    })
            
            # Sort by score and return top items
            scored_items.sort(key=lambda x: x['score'], reverse=True)
            return scored_items[:limit]
            
        except Exception as e:
            self.logger.error(f"Error scoring auctions: {str(e)}")
            return []
    
    def _extract_auction_features(self, auction, location):
        """Extract features from auction for rule matching"""
        features = set()
        
        # Seller features
        if hasattr(auction.seller, 'profile'):
            profile = auction.seller.profile
            if profile.is_seller_verified:
                features.add("Seller_Verified")
            
            # Rating categories
            rating = float(profile.seller_rating)
            if rating >= 4.5:
                features.add("Rating_Excellent")
            elif rating >= 4.0:
                features.add("Rating_Very_Good")
            elif rating >= 3.5:
                features.add("Rating_Good")
        
        # Category features
        features.add(f"Category_{auction.category.name.replace(' ', '_')}")
        
        # Location features
        if location and location.lower() in auction.state_region.lower():
            features.add(f"Location_{location}")
            features.add("Local_Item")
        
        # Price features
        price_range = self._get_price_range(float(auction.current_bid))
        features.add(f"Price_{price_range}")
        
        # Condition features
        features.add(f"Condition_{auction.condition.get_status_display().replace(' ', '_')}")
        
        # Success indicators
        if auction.total_bids >= 10:
            features.add("High_Demand")
        elif auction.total_bids >= 5:
            features.add("Medium_Demand")
        
        return features
    
    def _matches_rule(self, features, rule):
        """Check if auction features match rule antecedent"""
        antecedent_set = set(rule['antecedent'])
        return antecedent_set.issubset(features)
    
    def _get_price_range(self, price):
        """Categorize price into range"""
        if price < 5000:
            return "Budget"
        elif price < 20000:
            return "Mid_Range"
        elif price < 50000:
            return "Premium"
        else:
            return "Luxury"
    
    def _calculate_base_score(self, auction):
        """Calculate base score for auction"""
        score = 0
        
        # Seller verification
        if hasattr(auction.seller, 'profile') and auction.seller.profile.is_seller_verified:
            score += 50
        
        # Seller rating
        if hasattr(auction.seller, 'profile'):
            rating = float(auction.seller.profile.seller_rating)
            score += rating * 10
        
        # Demand indicator
        score += min(auction.total_bids * 5, 50)
        
        return score
    
    def _generate_recommendation_reasons(self, matching_rules):
        """Generate human-readable recommendation reasons"""
        reasons = []
        
        for rule in matching_rules[:2]:  # Top 2 rules
            antecedent = " & ".join([a.replace('_', ' ').title() for a in rule['antecedent']])
            consequent = " & ".join([c.replace('_', ' ').title() for c in rule['consequent']])
            reasons.append(f"Matches: {antecedent} → {consequent}")
        
        return reasons
    
    def _assess_risks(self, auction):
        """Assess risks for the auction"""
        risks = []
        
        if not hasattr(auction.seller, 'profile'):
            risks.append("New seller without profile")
        else:
            profile = auction.seller.profile
            if not profile.is_seller_verified:
                risks.append("Seller not verified")
            
            if float(profile.seller_rating) < 3.0:
                risks.append("Low seller rating")
            
            if profile.total_reviews == 0:
                risks.append("No seller reviews")
        
        if auction.total_bids == 0:
            risks.append("No bids yet")
        
        return risks

# Global instance
enhanced_recommendation_service = EnhancedRecommendationService()