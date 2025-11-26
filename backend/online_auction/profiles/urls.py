from django.urls import path
from . import views
#profile app
urlpatterns = [
    # Profile management
    path('profile/', views.UserProfileView.as_view(), name='user-profile'),
    
    # Feedback
    path('feedback/', views.UserFeedbackView.as_view(), name='user-feedback'),
    path('feedback/<uuid:user_id>/', views.UserFeedbackView.as_view(), name='user-feedback-specific'),
    
    # Statistics
    path('statistics/', views.ProfileStatisticsView.as_view(), name='profile-statistics'),
    path('statistics/<uuid:user_id>/', views.ProfileStatisticsView.as_view(), name='profile-statistics-specific'),

    # path("seller/<uuid:user_id>/", views.SellerProfileAPIView.as_view(), name="seller-profile"),

    # List all reviews for a seller
    # path("seller/<uuid:user_id>/reviews/", views.SellerReviewsAPIView.as_view(), name="seller-reviews"),

    # Create a new review for a seller
    # path("seller/<uuid:user_id>/reviews/create/", views.CreateSellerReviewAPIView.as_view(), name="create-seller-review"),
    
]