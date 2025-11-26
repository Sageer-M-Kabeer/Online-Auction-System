from django.urls import path
from . import views

app_name = 'recommendations'

urlpatterns = [
    # Seller Recommendations
    path('sellers/recommended/', views.seller_recommendations_api, name='seller-recommendations'),
    path('sellers/personalized/', views.personalized_recommendations_api, name='personalized-recommendations'),
    path('sellers/analytics/', views.seller_analytics_api, name='seller-analytics'),
    path('sellers/association-rules/', views.association_rules_api, name='association-rules'),
    path('sellers/refresh/', views.refresh_recommendations_api, name='refresh-recommendations'),
    
    # Item Recommendations
    path('items/recommended/', views.recommended_items_api, name='recommended-items'),
    path('items/similar/', views.similar_items_api, name='similar-items'),
    
    # Enhanced Recommendations (NEW)
    path('items/enhanced/', views.enhanced_recommendations_api, name='enhanced-recommendations'),
    path('rules/generate/', views.generate_rules_api, name='generate-rules'),
    path('rules/status/', views.rules_status_api, name='rules-status'),
]