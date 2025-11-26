from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from django.core.cache import cache

from .services import recommendation_service
from .serializers import (
    RecommendedSellerSerializer, 
    AssociationRuleSerializer,
    SellerAnalyticsSerializer
)
import logging

logger = logging.getLogger(__name__)

@api_view(['GET'])
@permission_classes([AllowAny])
def seller_recommendations_api(request):
    """
    Get recommended sellers based on association rule mining
    """
    try:
        limit = int(request.GET.get('limit', 10))
        use_cache = request.GET.get('use_cache', 'true').lower() == 'true'
        
        # Get user for personalization (if authenticated)
        user = request.user if request.user.is_authenticated else None
        
        recommendations = recommendation_service.get_recommended_sellers(
            user=user, 
            limit=limit, 
            use_cache=use_cache
        )
        
        serializer = RecommendedSellerSerializer(recommendations, many=True)
        
        return Response({
            'success': True,
            'count': len(recommendations),
            'sellers': serializer.data
        })
        
    except Exception as e:
        logger.error(f"Error in seller recommendations API: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to fetch seller recommendations',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def personalized_recommendations_api(request):
    """
    Get personalized seller recommendations based on user behavior
    """
    try:
        limit = int(request.GET.get('limit', 10))
        
        recommendations = recommendation_service.get_personalized_recommendations(
            user=request.user, 
            limit=limit
        )
        
        serializer = RecommendedSellerSerializer(recommendations, many=True)
        
        return Response({
            'success': True,
            'count': len(recommendations),
            'sellers': serializer.data,
            'personalized': True
        })
        
    except Exception as e:
        logger.error(f"Error in personalized recommendations API: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to fetch personalized recommendations',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def seller_analytics_api(request):
    """
    Get seller analytics and statistics
    """
    try:
        analytics = recommendation_service.get_seller_analytics()
        
        serializer = SellerAnalyticsSerializer(analytics)
        
        return Response({
            'success': True,
            'analytics': serializer.data
        })
        
    except Exception as e:
        logger.error(f"Error in seller analytics API: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to fetch seller analytics',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def association_rules_api(request):
    """
    Get association rules discovered by the algorithm
    """
    try:
        algorithm = SellerRecommendationAlgorithm()
        rules = algorithm.run_seller_recommendation_analysis()
        
        # Filter and limit rules
        min_confidence = float(request.GET.get('min_confidence', 50.0))
        filtered_rules = [rule for rule in rules if rule['confidence'] >= min_confidence]
        limit = int(request.GET.get('limit', 20))
        filtered_rules = filtered_rules[:limit]
        
        serializer = AssociationRuleSerializer(filtered_rules, many=True)
        
        return Response({
            'success': True,
            'count': len(filtered_rules),
            'rules': serializer.data,
            'min_confidence': min_confidence
        })
        
    except Exception as e:
        logger.error(f"Error in association rules API: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to fetch association rules',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def refresh_recommendations_api(request):
    """
    Force refresh recommendations (admin/privileged users)
    """
    try:
        # Clear cache
        cache_keys = [
            'seller_recommendations_10',
            'seller_recommendations_20',
            'seller_recommendations_50',
            'seller_analytics',
            f'personalized_recommendations_{request.user.id}_10'
        ]
        
        for key in cache_keys:
            cache.delete(key)
        
        # Trigger new analysis
        recommendation_service.get_recommended_sellers(use_cache=False)
        
        return Response({
            'success': True,
            'message': 'Recommendations cache cleared and refreshed'
        })
        
    except Exception as e:
        logger.error(f"Error refreshing recommendations: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to refresh recommendations',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    

#new added views from recent edits


@api_view(['GET'])
@permission_classes([AllowAny])
def recommended_items_api(request):
    """
    Get recommended items based on seller ratings, location, and item quality
    """
    try:
        limit = int(request.GET.get('limit', 20))
        location = request.GET.get('location', '')
        user = request.user if request.user.is_authenticated else None
        
        recommended_items = item_recommendation_service.get_recommended_items(
            user=user,
            location=location,
            limit=limit
        )
        
        # Serialize the data
        serialized_items = []
        for item in recommended_items:
            auction = item['auction']
            serialized_items.append({
                'id': auction.id,
                'title': auction.title,
                'description': auction.description,
                'current_bid': float(auction.current_bid),
                'starting_price': float(auction.starting_price),
                'seller_name': f"{auction.seller.first_name} {auction.seller.last_name}",
                'seller_rating': item['seller_rating'],
                'is_seller_verified': item['is_seller_verified'],
                'location': f"{auction.city_local_area}, {auction.state_region}",
                'category': auction.category.name,
                'condition': auction.condition.get_status_display(),
                'total_bids': item['total_bids'],
                'score': item['score'],
                'recommendation_reasons': item['recommendation_reasons'],
                'risk_flags': item['risk_flags'],
                'image_url': auction.photos.photo1.url if hasattr(auction, 'photos') and auction.photos.photo1 else None,
                'end_time': auction.end_time.isoformat() if auction.end_time else None,
                'is_risky': len(item['risk_flags']) > 0
            })
        
        return Response({
            'success': True,
            'count': len(serialized_items),
            'items': serialized_items
        })
        
    except Exception as e:
        logger.error(f"Error in recommended items API: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to fetch recommended items',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def similar_items_api(request):
    """
    Get similar items based on title and description
    """
    try:
        title = request.GET.get('title', '')
        description = request.GET.get('description', '')
        limit = int(request.GET.get('limit', 10))
        
        if not title:
            return Response({
                'success': False,
                'error': 'Title parameter is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        similar_items = item_recommendation_service.get_similar_items(
            title=title,
            description=description,
            limit=limit
        )
        
        # Serialize similar items
        serialized_items = []
        for item in similar_items:
            auction = item['auction']
            serialized_items.append({
                'id': auction.id,
                'title': auction.title,
                'current_bid': float(auction.current_bid),
                'seller_name': f"{auction.seller.first_name} {auction.seller.last_name}",
                'seller_rating': item['seller_rating'],
                'is_seller_verified': item['is_seller_verified'],
                'similarity_score': round(item['similarity_score'], 2),
                'image_url': auction.photos.photo1.url if hasattr(auction, 'photos') and auction.photos.photo1 else None
            })
        
        return Response({
            'success': True,
            'count': len(serialized_items),
            'items': serialized_items
        })
        
    except Exception as e:
        logger.error(f"Error in similar items API: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to fetch similar items',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    

#ebhanced recommendation rule generation test views
@api_view(['GET'])
@permission_classes([AllowAny])
def enhanced_recommendations_api(request):
    """Get enhanced recommendations using generated rules"""
    try:
        limit = int(request.GET.get('limit', 20))
        location = request.GET.get('location', 'Yobe')
        user = request.user if request.user.is_authenticated else None
        
        from .services.recommendation_service import enhanced_recommendation_service
        recommendations = enhanced_recommendation_service.get_enhanced_recommendations(
            user=user,
            location=location,
            limit=limit
        )
        
        # Serialize the data
        serialized_items = []
        for item in recommendations:
            auction = item['auction']
            serialized_items.append({
                'id': auction.id,
                'title': auction.title,
                'description': auction.description,
                'current_bid': float(auction.current_bid),
                'starting_price': float(auction.starting_price),
                'seller_name': f"{auction.seller.first_name} {auction.seller.last_name}",
                'seller_rating': float(auction.seller.profile.seller_rating) if hasattr(auction.seller, 'profile') else 0.0,
                'is_seller_verified': auction.seller.profile.is_seller_verified if hasattr(auction.seller, 'profile') else False,
                'location': f"{auction.city_local_area}, {auction.state_region}",
                'category': auction.category.name,
                'condition': auction.condition.get_status_display(),
                'total_bids': auction.total_bids,
                'score': round(item['score'], 2),
                'matching_rules_count': item['matching_rules_count'],
                'recommendation_reasons': item['recommendation_reasons'],
                'risk_flags': item['risk_flags'],
                'image_url': auction.photos.photo1.url if hasattr(auction, 'photos') and auction.photos.photo1 else None,
                'end_time': auction.end_time.isoformat() if auction.end_time else None,
                'is_risky': len(item['risk_flags']) > 0
            })
        
        return Response({
            'success': True,
            'count': len(serialized_items),
            'items': serialized_items,
            'recommendation_engine': 'enhanced_rules'
        })
        
    except Exception as e:
        logger.error(f"Error in enhanced recommendations API: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to fetch enhanced recommendations',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_rules_api(request):
    """Trigger rule generation (admin/privileged users)"""
    try:
        from django.core.management import call_command
        from io import StringIO
        import sys
        
        # Capture command output
        output = StringIO()
        sys.stdout = output
        
        # Generate rules
        call_command('generate_rules')
        
        # Restore stdout
        sys.stdout = sys.__stdout__
        
        result = output.getvalue()
        
        return Response({
            'success': True,
            'message': 'Rules generated successfully',
            'output': result
        })
        
    except Exception as e:
        logger.error(f"Error generating rules: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to generate rules',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def rules_status_api(request):
    """Get status of current rules in cache"""
    try:
        from django.core.cache import cache
        
        rules = cache.get('enhanced_association_rules', [])
        
        # Calculate statistics
        if rules:
            avg_confidence = sum(r['confidence'] for r in rules) / len(rules)
            avg_support = sum(r['support'] for r in rules) / len(rules)
            avg_lift = sum(r['lift'] for r in rules) / len(rules)
            
            rule_types = {}
            for rule in rules:
                rule_type = rule.get('rule_type', 'unknown')
                rule_types[rule_type] = rule_types.get(rule_type, 0) + 1
        else:
            avg_confidence = avg_support = avg_lift = 0
            rule_types = {}
        
        return Response({
            'success': True,
            'rules_count': len(rules),
            'cache_status': 'loaded' if rules else 'empty',
            'statistics': {
                'avg_confidence': round(avg_confidence, 2),
                'avg_support': round(avg_support, 2),
                'avg_lift': round(avg_lift, 2),
                'rule_types': rule_types
            },
            'last_updated': cache.get('rules_last_updated', 'Never')
        })
        
    except Exception as e:
        logger.error(f"Error getting rules status: {str(e)}")
        return Response({
            'success': False,
            'error': 'Failed to get rules status',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)