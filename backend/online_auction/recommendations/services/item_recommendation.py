import logging
from typing import List, Dict, Any, Optional
from django.db.models import Q, Count, Avg, F
from django.core.cache import cache
from auctions.models import Auction, Category, Bid
from users.models import User
from profiles.models import UserProfile
import re
from difflib import SequenceMatcher

logger = logging.getLogger(__name__)

class ItemRecommendationService:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def get_recommended_items(self, user=None, location=None, limit: int = 20) -> List[Dict[str, Any]]:
        """
        Get recommended items based on seller ratings, verification status, 
        item similarity, and location matching
        """
        try:
            cache_key = f"recommended_items_{location}_{limit}"
            cached_results = cache.get(cache_key)
            
            if cached_results:
                return cached_results
            
            # Get active auctions
            active_auctions = Auction.objects.filter(
                is_active=True
            ).select_related(
                'seller', 'seller__profile', 'category', 'condition'
            ).prefetch_related('bids', 'photos')
            
            scored_items = []
            
            for auction in active_auctions:
                score = 0
                recommendation_reasons = []
                risk_flags = []
                
                # ===== SELLER SCORING =====
                seller_score, seller_reasons, seller_risks = self._calculate_seller_score(auction.seller)
                score += seller_score
                recommendation_reasons.extend(seller_reasons)
                risk_flags.extend(seller_risks)
                
                # ===== LOCATION MATCHING =====
                if location:
                    location_score, location_reason = self._calculate_location_score(auction, location)
                    score += location_score
                    if location_reason:
                        recommendation_reasons.append(location_reason)
                
                # ===== ITEM QUALITY SCORING =====
                quality_score, quality_reasons = self._calculate_item_quality_score(auction)
                score += quality_score
                recommendation_reasons.extend(quality_reasons)
                
                # ===== PRICE COMPETITIVENESS =====
                price_score, price_reason = self._calculate_price_score(auction)
                score += price_score
                if price_reason:
                    recommendation_reasons.append(price_reason)
                
                # Prepare item data
                item_data = {
                    'auction': auction,
                    'score': score,
                    'recommendation_reasons': recommendation_reasons[:3],  # Top 3 reasons
                    'risk_flags': risk_flags,
                    'seller_rating': float(auction.seller.profile.seller_rating) if hasattr(auction.seller, 'profile') else 0.0,
                    'is_seller_verified': auction.seller.profile.is_seller_verified if hasattr(auction.seller, 'profile') else False,
                    'location_match': location and location.lower() in auction.state_region.lower(),
                    'current_bid': float(auction.current_bid),
                    'total_bids': auction.total_bids
                }
                
                scored_items.append(item_data)
            
            # Sort by score and apply risk filtering
            scored_items.sort(key=lambda x: x['score'], reverse=True)
            
            # Separate risky and safe items
            safe_items = [item for item in scored_items if not item['risk_flags']]
            risky_items = [item for item in scored_items if item['risk_flags']]
            
            # Return safe items first, then risky items with warnings
            final_items = safe_items + risky_items
            final_items = final_items[:limit]
            
            # Cache results for 30 minutes
            cache.set(cache_key, final_items, 1800)
            
            return final_items
            
        except Exception as e:
            self.logger.error(f"Error getting recommended items: {str(e)}")
            return []
    
    def get_similar_items(self, title: str, description: str = "", limit: int = 10) -> List[Dict[str, Any]]:
        """
        Find similar items based on title and description matching
        """
        try:
            active_auctions = Auction.objects.filter(
                is_active=True
            ).select_related('seller', 'seller__profile', 'category')
            
            scored_items = []
            
            for auction in active_auctions:
                similarity_score = self._calculate_similarity_score(
                    title, description, auction.title, auction.description
                )
                
                if similarity_score > 0.3:  # Minimum similarity threshold
                    seller_score, _, _ = self._calculate_seller_score(auction.seller)
                    
                    total_score = (similarity_score * 100) + (seller_score * 0.5)
                    
                    scored_items.append({
                        'auction': auction,
                        'similarity_score': similarity_score,
                        'total_score': total_score,
                        'seller_rating': float(auction.seller.profile.seller_rating) if hasattr(auction.seller, 'profile') else 0.0,
                        'is_seller_verified': auction.seller.profile.is_seller_verified if hasattr(auction.seller, 'profile') else False,
                        'current_bid': float(auction.current_bid)
                    })
            
            # Sort by total score
            scored_items.sort(key=lambda x: x['total_score'], reverse=True)
            return scored_items[:limit]
            
        except Exception as e:
            self.logger.error(f"Error finding similar items: {str(e)}")
            return []
    
    def _calculate_seller_score(self, seller: User) -> tuple:
        """Calculate seller score based on rating, verification, and reputation"""
        score = 0
        reasons = []
        risks = []
        
        profile = getattr(seller, 'profile', None)
        if not profile:
            risks.append("New seller without profile")
            return score, reasons, risks
        
        # Verification bonus
        if profile.is_seller_verified:
            score += 50
            reasons.append("Verified seller")
        else:
            score -= 10
            risks.append("Seller not verified")
        
        # Rating scoring
        rating = float(profile.seller_rating)
        if rating >= 4.5:
            score += 40
            reasons.append("Excellent seller rating")
        elif rating >= 4.0:
            score += 30
            reasons.append("Very good seller rating")
        elif rating >= 3.5:
            score += 20
            reasons.append("Good seller rating")
        elif rating >= 3.0:
            score += 10
        elif rating >= 2.0:
            score -= 20
            risks.append("Low seller rating")
        else:
            score -= 40
            risks.append("Very low seller rating")
        
        # Review volume
        if profile.total_reviews >= 20:
            score += 20
            reasons.append("Established seller with many reviews")
        elif profile.total_reviews >= 10:
            score += 10
        elif profile.total_reviews == 0:
            score -= 15
            risks.append("New seller with no reviews")
        
        # Seller status
        if profile.seller_status == 'good':
            score += 25
            reasons.append("Consistently positive performance")
        elif profile.seller_status == 'excellent':
            score += 35
            reasons.append("Outstanding seller performance")
        elif profile.seller_status == 'poor':
            score -= 30
            risks.append("Poor seller performance history")
        
        return score, reasons, risks
    
    def _calculate_location_score(self, auction: Auction, user_location: str) -> tuple:
        """Calculate score based on location matching"""
        user_location_lower = user_location.lower()
        auction_state_lower = auction.state_region.lower()
        auction_city_lower = auction.city_local_area.lower()
        
        # Exact state match
        if user_location_lower in auction_state_lower:
            return 30, "Available in your state"
        
        # Partial location match
        if (user_location_lower in auction_city_lower or 
            any(term in auction_city_lower for term in user_location_lower.split())):
            return 20, "Available in your area"
        
        return 0, ""
    
    def _calculate_item_quality_score(self, auction: Auction) -> tuple:
        """Calculate score based on item quality indicators"""
        score = 0
        reasons = []
        
        # Condition scoring
        condition = auction.condition.status
        if condition == 'brand_new':
            score += 25
            reasons.append("Brand new condition")
        elif condition == 'open_box':
            score += 20
            reasons.append("Open box - like new")
        elif condition == 'used_like_new':
            score += 15
            reasons.append("Used - like new condition")
        elif condition == 'used_fair':
            score += 5
        elif condition in ['needs_repair', 'not_working']:
            score -= 10
        
        # Demand indicators
        if auction.total_bids >= 10:
            score += 20
            reasons.append("High demand item")
        elif auction.total_bids >= 5:
            score += 10
            reasons.append("Popular item")
        
        # Description quality
        if len(auction.description) > 200:
            score += 10
            reasons.append("Detailed description")
        
        # Multiple photos
        if hasattr(auction, 'photos'):
            photo_count = sum(1 for i in range(1, 11) if getattr(auction.photos, f'photo{i}', None))
            if photo_count >= 3:
                score += 15
                reasons.append("Multiple photos available")
            elif photo_count >= 1:
                score += 5
        
        return score, reasons
    
    def _calculate_price_score(self, auction: Auction) -> tuple:
        """Calculate score based on price competitiveness"""
        current_bid = float(auction.current_bid)
        
        # Compare with similar items in category
        similar_priced = Auction.objects.filter(
            category=auction.category,
            is_active=True,
            current_bid__range=(current_bid * 0.7, current_bid * 1.3)
        ).count()
        
        if similar_priced > 5:
            return 10, "Competitively priced"
        elif similar_priced > 2:
            return 5, "Fair market price"
        
        return 0, ""
    
    def _calculate_similarity_score(self, title1: str, desc1: str, title2: str, desc2: str) -> float:
        """Calculate similarity between two items"""
        # Title similarity (weighted higher)
        title_similarity = SequenceMatcher(None, title1.lower(), title2.lower()).ratio()
        
        # Extract key features for comparison
        features1 = self._extract_features(desc1)
        features2 = self._extract_features(desc2)
        
        # Feature matching
        feature_score = 0
        if features1 and features2:
            common_features = set(features1) & set(features2)
            feature_score = len(common_features) / max(len(set(features1)), len(set(features2)))
        
        # Combined score (70% title, 30% features)
        final_score = (title_similarity * 0.7) + (feature_score * 0.3)
        return final_score
    
    def _extract_features(self, text: str) -> List[str]:
        """Extract key features from description text"""
        if not text:
            return []
        
        features = []
        text_lower = text.lower()
        
        # Common product features to look for
        feature_keywords = {
            'storage': ['gb', 'tb', 'storage', 'capacity', 'memory'],
            'ram': ['ram', 'memory', 'ddr'],
            'color': ['black', 'white', 'blue', 'red', 'green', 'gold', 'silver', 'space gray'],
            'size': ['inch', '"', 'display', 'screen'],
            'condition': ['new', 'used', 'refurbished', 'open box'],
            'brand': ['iphone', 'samsung', 'xiaomi', 'tecno', 'infinix', 'nokia']
        }
        
        for feature_type, keywords in feature_keywords.items():
            for keyword in keywords:
                if keyword in text_lower:
                    features.append(f"{feature_type}_{keyword}")
                    break
        
        return features

# Global instance
item_recommendation_service = ItemRecommendationService()