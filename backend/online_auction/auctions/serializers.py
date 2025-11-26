from profiles.models import User
from .utils import get_seller_details_by_auction_id
from rest_framework import serializers
from .models import Auction, Bid, Category, Photo
from django.utils import timezone 



class CategorySerializer(serializers.ModelSerializer):
    icon = serializers.SerializerMethodField()
    auction_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'icon', 'auction_count']

    def get_icon(self, obj):
        if obj.icon:
            return self.context['request'].build_absolute_uri(obj.icon.url)
        return None

    def get_auction_count(self, obj):
        # Count only active auctions (recommended)
        return obj.auctions.filter(is_active=True).count()





# Add to your existing serializers.py
from .models import Auction, Category, Condition, Photo, Shipping

class AuctionCreateSerializer(serializers.ModelSerializer):
    category_id = serializers.UUIDField(write_only=True)
    condition_id = serializers.UUIDField(write_only=True)
    
    # Photo fields - make photo1 required, others optional
    photo1 = serializers.ImageField(required=True, write_only=True)
    photo2 = serializers.ImageField(required=False, write_only=True, allow_null=True)
    photo3 = serializers.ImageField(required=False, write_only=True, allow_null=True)
    photo4 = serializers.ImageField(required=False, write_only=True, allow_null=True)
    photo5 = serializers.ImageField(required=False, write_only=True, allow_null=True)
    
    # Shipping fields
    shipping_method = serializers.ChoiceField(
        choices=Shipping.METHOD_CHOICES, 
        write_only=True, 
        required=False,
        allow_null=True
    )
    buyer_shipping_cost = serializers.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        write_only=True, 
        required=False,
        allow_null=True,
        default=0.00
    )
    seller_shipping_cost = serializers.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        write_only=True, 
        required=False,
        allow_null=True,
        default=0.00
    )
    
    class Meta:
        model = Auction
        fields = [
            'title', 'description', 'category_id', 'condition_id',
            'starting_price', 'bid_increment', 'reserve_price', 'buy_now_price',
            'duration', 'state_region', 'city_local_area',
            'photo1', 'photo2', 'photo3', 'photo4', 'photo5',  # Photo uploads
            'shipping_method', 'buyer_shipping_cost', 'seller_shipping_cost'  # Shipping info
        ]
    
    def validate(self, data):
        # Your existing validation logic...
        
        # Validate that at least photo1 is provided
        if 'photo1' not in data:
            raise serializers.ValidationError({
                "photo1": "At least one photo is required"
            })
        
        return data
    
    def create(self, validated_data):
        # Extract photo data
        photo_data = {}
        for i in range(1, 6):
            photo_field = f'photo{i}'
            if photo_field in validated_data and validated_data[photo_field]:
                photo_data[photo_field] = validated_data.pop(photo_field)
        
        # Extract shipping data
        shipping_method = validated_data.pop('shipping_method', None)
        buyer_shipping_cost = validated_data.pop('buyer_shipping_cost', 0.00)
        seller_shipping_cost = validated_data.pop('seller_shipping_cost', 0.00)
        
        # Get category and condition
        category_id = validated_data.pop('category_id')
        condition_id = validated_data.pop('condition_id')
        
        category = Category.objects.get(id=category_id)
        condition = Condition.objects.get(id=condition_id)
        
        # Create auction
        auction = Auction.objects.create(
            **validated_data,
            category=category,
            condition=condition,
            seller=self.context['request'].user
        )
        
        # Create photos - only create if we have photo data
        if photo_data:
            Photo.objects.create(auction=auction, **photo_data)
        
        # Create shipping info if provided
        if shipping_method:
            Shipping.objects.create(
                auction=auction,
                method=shipping_method,
                buyer_amount_to_pay=buyer_shipping_cost or 0.00,
                seller_amount_to_pay=seller_shipping_cost or 0.00
            )
        
        return auction

# Also update your existing AuctionSerializer to include all necessary fields
class AuctionSerializer(serializers.ModelSerializer):
    primary_photo = serializers.SerializerMethodField()
    current_bid = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_bids = serializers.IntegerField(read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    condition_display = serializers.CharField(source='condition.get_status_display', read_only=True)
    time_remaining = serializers.SerializerMethodField()
    is_ended = serializers.BooleanField(read_only=True)

    class Meta:
        model = Auction
        fields = [
            'id', 'title', 'description', 'starting_price', 'current_bid',
            'total_bids', 'state_region', 'city_local_area', 'primary_photo', 
            'duration', 'created_at', 'category_name', 'condition_display',
            'time_remaining', 'is_ended', 'bid_increment', 'reserve_price', 
            'buy_now_price', 'is_active'
        ]

    def get_primary_photo(self, obj):
        photo = obj.photos.first()
        if photo and photo.photo1:
            return self.context['request'].build_absolute_uri(photo.photo1.url)
        return None

    def get_time_remaining(self, obj):
        if obj.end_time:
            if obj.is_ended:
                return "Ended"
            remaining = obj.end_time - timezone.now()
            days = remaining.days
            hours = remaining.seconds // 3600
            minutes = (remaining.seconds // 60) % 60
            return f"{days}d {hours}h {minutes}m"
        return "Not set"

# Update AuctionDetailSerializer as well
class AuctionDetailSerializer(serializers.ModelSerializer):
    photos = serializers.SerializerMethodField()
    current_bid = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_bids = serializers.IntegerField(read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    condition_display = serializers.CharField(source='condition.get_status_display', read_only=True)
    time_remaining = serializers.SerializerMethodField()
    is_ended = serializers.BooleanField(read_only=True)
    seller_name = serializers.CharField(source='seller.get_full_name', read_only=True)
    shipping_info = serializers.SerializerMethodField()
    min_next_bid = serializers.SerializerMethodField()

    class Meta:
        model = Auction
        fields = [
            'id', 'title', 'description', 'starting_price', 'current_bid',
            'total_bids', 'state_region', 'city_local_area', 'photos', 
            'created_at', 'category_name', 'condition_display', 'time_remaining',
            'is_ended', 'seller_name', 'bid_increment', 'reserve_price',
            'buy_now_price', 'is_active', 'shipping_info', 'min_next_bid',
            'duration', 'end_time'
        ]

    def get_photos(self, obj):
        request = self.context['request']
        photos = obj.photos.all()
        if not photos:
            return []
        
        photo_list = []
        photo_obj = photos.first()  # Get the first photo object
        
        # Check each photo field from photo1 to photo10
        for i in range(1, 11):
            photo_field = getattr(photo_obj, f'photo{i}', None)
            if photo_field:
                photo_list.append({
                    f'photo{i}': request.build_absolute_uri(photo_field.url)
                })
        
        return photo_list

    def get_time_remaining(self, obj):
        if obj.end_time:
            if obj.is_ended:
                return "Ended"
            remaining = obj.end_time - timezone.now()
            days = remaining.days
            hours = remaining.seconds // 3600
            minutes = (remaining.seconds // 60) % 60
            return f"{days}d {hours}h {minutes}m"
        return "Not set"

    def get_shipping_info(self, obj):
        try:
            shipping = obj.shipping
            return {
                'method': shipping.get_method_display(),
                'method_code': shipping.method,
                'buyer_amount': shipping.buyer_amount_to_pay,
                'seller_amount': shipping.seller_amount_to_pay
            }
        except Shipping.DoesNotExist:
            return None

    def get_min_next_bid(self, obj):
        return obj.get_min_next_bid()


class CategoryDetailSerializer(serializers.ModelSerializer):
    auctions = AuctionSerializer(many=True, read_only=True)
    icon = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'icon', 'auctions']

    def get_icon(self, obj):
        if obj.icon:
            return self.context['request'].build_absolute_uri(obj.icon.url)
        return None

class AuctionDetailSerializer(serializers.ModelSerializer):
    photos = serializers.SerializerMethodField()
    current_bid = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_bids = serializers.IntegerField(read_only=True)

    class Meta:
        model = Auction
        fields = [
            'id', 'title', 'description', 'starting_price', 'current_bid',
            'total_bids', 'state_region', 'city_local_area', 'photos', 'created_at'
        ]

    def get_photos(self, obj):
        request = self.context['request']
        photos = obj.photos.all()
        output = []
        for p in photos:
            output.append({
                'photo1': request.build_absolute_uri(p.photo1.url) if p.photo1 else None,
                'photo2': request.build_absolute_uri(p.photo2.url) if p.photo2 else None,
                'photo3': request.build_absolute_uri(p.photo3.url) if p.photo3 else None,
            })
        return output
    
class PlaceBidSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=12, decimal_places=2)

    def validate(self, data):
        request = self.context['request']
        auction = self.context['auction']
        amount = data['amount']

        if amount <= auction.current_bid:
            raise serializers.ValidationError("Bid must be higher than current bid")

        return data

class BidSerializer(serializers.ModelSerializer):
    bidder = serializers.CharField(source='bidder.username', read_only=True)

    class Meta:
        model = Bid
        fields = ['id', 'bidder', 'amount', 'created_at']



class AuctionSellerSerializer(serializers.Serializer):
    seller = serializers.SerializerMethodField()

    def get_seller(self, obj):
        return get_seller_details_by_auction_id(obj.id)

from django.contrib.auth import get_user_model
from django.db.models import Count, Avg, Q
from rest_framework import generics, permissions
from rest_framework.response import Response
from .models import Auction, Bid
from .serializers import AuctionSerializer

class SellerProfileAPIView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    
    def get(self, request, user_id):
        try:
            seller = User.objects.get(id=user_id)
            
            # Get seller's active auctions
            active_auctions = Auction.objects.filter(
                seller=seller, 
                is_active=True
            ).order_by('-created_at')
            
            # Get seller's completed auctions
            completed_auctions = Auction.objects.filter(
                seller=seller, 
                is_ended=True
            ).order_by('-end_time')
            
            # Calculate seller statistics
            total_auctions = Auction.objects.filter(seller=seller).count()
            successful_auctions = Auction.objects.filter(
                seller=seller, 
                is_ended=True,
                bids__is_winning=True
            ).distinct().count()
            
            # Calculate success rate
            success_rate = (successful_auctions / total_auctions * 100) if total_auctions > 0 else 0
            
            # Get average rating (you might want to implement a rating system)
            # For now, we'll use a placeholder
            average_rating = 4.5  # This should come from your feedback system
            
            # Get member since date
            member_since = seller.date_joined.strftime('%B %Y')
            
            seller_data = {
                'id': seller.id,
                'name': seller.get_full_name() or seller.username,
                'email': seller.email,
                'username': seller.username,
                'member_since': member_since,
                'total_auctions': total_auctions,
                'successful_auctions': successful_auctions,
                'success_rate': round(success_rate, 1),
                'average_rating': average_rating,
                'verified': seller.is_active,  # You can add a verified seller field
            }
            
            # Serialize auctions
            active_auctions_data = AuctionSerializer(
                active_auctions, 
                many=True, 
                context={'request': request}
            ).data
            
            completed_auctions_data = AuctionSerializer(
                completed_auctions, 
                many=True, 
                context={'request': request}
            ).data
            
            return Response({
                'seller': seller_data,
                'active_auctions': active_auctions_data,
                'completed_auctions': completed_auctions_data,
                'statistics': {
                    'total_listings': total_auctions,
                    'success_rate': f"{success_rate:.1f}%",
                    'average_rating': average_rating,
                    'member_since': member_since,
                }
            })
            
        except User.DoesNotExist:
            return Response(
                {'error': 'Seller not found'}, 
                status=404
            )