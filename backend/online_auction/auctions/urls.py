from django.urls import path
from .views import AuctionBidsAPIView, AuctionCreateAPIView, AuctionDetailAPIView, AuctionListAPIView, AuctionSellerDetailView, CategoryListAPIView, CategoryDetailAPIView, LeadingBidAPIView, PlaceBidAPIView,SellerAuctionsAPIView

urlpatterns = [
    path('categories/', CategoryListAPIView.as_view(), name="category-list"),
    path('categories/<uuid:id>/', CategoryDetailAPIView.as_view(), name="category-detail"),
    path('auctions/', AuctionListAPIView.as_view()),
    path('auctions/<uuid:id>/', AuctionDetailAPIView.as_view()),
    path('auctions/<uuid:id>/bid/', PlaceBidAPIView.as_view()),
    path('auctions/<uuid:id>/bids/', AuctionBidsAPIView.as_view()),
    path('auctions/<uuid:id>/winner/', LeadingBidAPIView.as_view()),
    path('api/auctions/create/', AuctionCreateAPIView.as_view(), name='auction-create'),
    path('seller/<uuid:auction_id>/', AuctionSellerDetailView.as_view(), name='auction-seller-detail'),

]
