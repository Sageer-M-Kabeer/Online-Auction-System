from django.http import Http404
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response
from .models import Auction, Bid, Category, Shipping
from .serializers import AuctionDetailSerializer, AuctionSellerSerializer, AuctionSerializer, BidSerializer, CategorySerializer, PlaceBidSerializer
from django.utils import timezone 

from .models import Category
from .serializers import CategoryDetailSerializer

# Get all categories
class CategoryListAPIView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


# Get single category by ID
class CategoryDetailAPIView(generics.RetrieveAPIView):
    queryset = Category.objects.all()
    serializer_class = CategoryDetailSerializer
    lookup_field = 'id'

class AuctionListAPIView(generics.ListAPIView):
    queryset = Auction.objects.all().order_by('-created_at')
    serializer_class = AuctionSerializer

class AuctionDetailAPIView(generics.RetrieveAPIView):
    queryset = Auction.objects.all()
    serializer_class = AuctionSerializer
    lookup_field = 'id'



from rest_framework import generics, status
from rest_framework.response import Response
from .models import Auction, Bid
from .serializers import PlaceBidSerializer

class PlaceBidAPIView(generics.CreateAPIView):
    serializer_class = PlaceBidSerializer
    # permission_classes = [IsAuthenticated]

    def post(self, request, id):
        auction = Auction.objects.get(id=id)
        serializer = self.get_serializer(
            data=request.data, context={'request': request, 'auction': auction}
        )
        serializer.is_valid(raise_exception=True)

        amount = serializer.validated_data['amount']

        # Get current highest bid
        highest_bid = auction.bids.order_by('-amount').first()
        current_bid = highest_bid.amount if highest_bid else auction.starting_price

        # Validate new bid
        if amount <= current_bid:
            return Response(
                {"error": f"Bid must be higher than the current highest bid of ₦{current_bid}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Unset previous winning bid
        if highest_bid:
            highest_bid.is_winning = False
            highest_bid.save(update_fields=['is_winning'])

        # Create new bid as winning
        bid = Bid.objects.create(
            auction=auction,
            bidder=request.user,
            amount=amount,
            is_winning=True
        )

        return Response(
            {
                "message": "Bid placed successfully!",
                "bid_id": str(bid.id),
                "current_highest_bid": str(bid.amount)
            },
            status=status.HTTP_201_CREATED
        )


class AuctionBidsAPIView(generics.ListAPIView):
    serializer_class = BidSerializer

    def get_queryset(self):
        return Bid.objects.filter(auction_id=self.kwargs['id']).order_by('-amount')

class LeadingBidAPIView(generics.RetrieveAPIView):
    serializer_class = BidSerializer

    def get_object(self):
        bids = Bid.objects.filter(auction_id=self.kwargs['id']).order_by('-amount')
        if bids.exists():
            return bids.first()
        raise Http404("No bids yet")

from rest_framework import generics, status, permissions
from rest_framework.response import Response
from .models import Auction, Category, Condition
from .serializers import AuctionCreateSerializer, AuctionSerializer, AuctionDetailSerializer

class AuctionCreateAPIView(generics.CreateAPIView):
    serializer_class = AuctionCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        auction = serializer.save()
        
        # Return the created auction using your existing detail serializer
        detail_serializer = AuctionDetailSerializer(
            auction, 
            context={'request': request}
        )
        
        return Response(
            {
                "message": "Auction created successfully!",
                "auction": detail_serializer.data
            },
            status=status.HTTP_201_CREATED
        )


class AuctionCreateAPIView(generics.CreateAPIView):
    serializer_class = AuctionCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        auction = serializer.save()
        
        # Return the created auction using your existing detail serializer
        detail_serializer = AuctionDetailSerializer(
            auction, 
            context={'request': request}
        )
        
        return Response(
            {
                "message": "Auction created successfully!",
                "auction": detail_serializer.data
            },
            status=status.HTTP_201_CREATED
        )

# Add this view to get conditions for the form
class ConditionListAPIView(generics.ListAPIView):
    queryset = Condition.objects.all()
    
    def list(self, request, *args, **kwargs):
        conditions = self.get_queryset()
        data = [
            {
                'id': condition.id,
                'status': condition.status,
                'description': condition.get_status_display()
            }
            for condition in conditions
        ]
        return Response(data)

# Add this view to get shipping methods
class ShippingMethodsAPIView(generics.ListAPIView):
    def list(self, request, *args, **kwargs):
        methods = [
            {
                'value': choice[0],
                'label': choice[1]
            }
            for choice in Shipping.METHOD_CHOICES
        ]
        return Response(methods)
    
class AuctionSellerDetailView(generics.RetrieveAPIView):
    def get(self, request, auction_id):
        auction = get_object_or_404(Auction, id=auction_id)
        serializer = AuctionSellerSerializer(auction)
        return Response(serializer.data)
    
class SellerAuctionsAPIView(generics.ListAPIView):
    serializer_class = AuctionSerializer
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        user_id = self.kwargs['user_id']
        return Auction.objects.filter(
            seller_id=user_id, 
            is_active=True
        ).order_by('-created_at')