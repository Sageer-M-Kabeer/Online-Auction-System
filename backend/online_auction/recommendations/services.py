from django.db.models import Count, Avg, Q
from users.models import User
from profiles.models import UserProfile
from auctions.models import Auction, Bid
from .algorithms.seller_recommendation import SellerRecommendationAlgorithm
from django.core.cache import cache
import json
from datetime import datetime, timedelta

class SellerRecommendationService:
    def __init__(self):
        self.algorithm = SellerRecommendationAlgorithm()
    
    def get_recommended_sellers(self, user=None, limit=10, use_cache=True):
        """Get recommended sellers with caching"""
        cache_key = f"seller_recommendations_{limit}"
        
        if use_cache:
            cached = cache.get(cache_key)
            if cached:
                return cached
        
        recommendations = self.algorithm.get_recommended_sellers(user, limit)
        
        # Cache for 1 hour
        if use_cache:
            cache.set(cache_key, recommendations, 3600)
        
        return recommendations
    
    def get_seller_analytics(self):
        """Get overall seller analytics"""
        cache_key = "seller_analytics"
        cached = cache.get(cache_key)
        if cached:
            return cached
        
        total_sellers = User.objects.filter(auctions__isnull=False).distinct().count()
        verified_sellers = User.objects.filter(profile__is_seller_verified=True).count()
        high_rated_sellers = User.objects.filter(profile__seller_rating__gte=4.0).count()
        
        # Average rating
        avg_rating = UserProfile.objects.filter(
            user__auctions__isnull=False
        ).aggregate(avg_rating=Avg('seller_rating'))['avg_rating'] or 0
        
        # Status distribution
        status_distribution = UserProfile.objects.filter(
            user__auctions__isnull=False
        ).values('seller_status').annotate(
            count=Count('id')
        )
        
        status_dict = {item['seller_status']: item['count'] for item in status_distribution}
        
        analytics = {
            'total_sellers': total_sellers,
            'verified_sellers': verified_sellers,
            'high_rated_sellers': high_rated_sellers,
            'average_rating': round(avg_rating, 2),
            'status_distribution': status_dict
        }
        
        # Cache for 30 minutes
        cache.set(cache_key, analytics, 1800)
        
        return analytics
    
    def get_personalized_recommendations(self, user, limit=10):
        """Get personalized recommendations based on user behavior"""
        if not user.is_authenticated:
            return self.get_recommended_sellers(limit=limit)
        
        cache_key = f"personalized_recommendations_{user.id}_{limit}"
        cached = cache.get(cache_key)
        if cached:
            return cached
        
        # Get user's bidding and watchlist history
        user_bid_categories = Bid.objects.filter(
            bidder=user
        ).values_list(
            'auction__category__name', flat=True
        ).distinct()
        
        user_watchlist_categories = user.watchlist_items.values_list(
            'auction__category__name', flat=True
        ).distinct()
        
        all_categories = set(list(user_bid_categories) + list(user_watchlist_categories))
        
        # Get recommendations and filter by user preferences
        recommendations = self.get_recommended_sellers(user, limit=limit*2, use_cache=False)
        
        # Boost score for sellers in user's preferred categories
        personalized_recommendations = []
        for rec in recommendations:
            seller_categories = Auction.objects.filter(
                seller=rec['seller']
            ).values_list('category__name', flat=True).distinct()
            
            # Calculate category match score
            category_match = len(set(seller_categories).intersection(all_categories))
            boosted_score = rec['score'] + (category_match * 5)
            
            personalized_recommendations.append({
                **rec,
                'score': boosted_score,
                'category_match_count': category_match
            })
        
        # Sort by boosted score and limit
        personalized_recommendations.sort(key=lambda x: x['score'], reverse=True)
        result = personalized_recommendations[:limit]
        
        # Cache for 15 minutes
        cache.set(cache_key, result, 900)
        
        return result

recommendation_service = SellerRecommendationService()
