import uuid
from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone
from users.models import User

class Category(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    icon = models.ImageField(upload_to='category_icons/', blank=True, null=True)    
    
    class Meta:
        verbose_name_plural = "Categories"
        ordering = ['name']
    
    def __str__(self):
        return self.name
    def get_auction_count(self, obj):
        return obj.auctions.filter(is_active=True).count()

class Condition(models.Model):
    CONDITION_CHOICES = [
        ('brand_new', 'Brand New'),
        ('open_box', 'Open Box'),
        ('used_like_new', 'Used - Like New'),
        ('used_fair', 'Used - Fair'),
        ('needs_repair', 'Needs Repair'),
        ('not_working', 'Not Working'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    status = models.CharField(max_length=20, choices=CONDITION_CHOICES, unique=True)
    
    class Meta:
        ordering = ['status']
    
    def __str__(self):
        return self.get_status_display()

class Auction(models.Model):
    DURATION_CHOICES = [
        (1, '1 Day'),
        (3, '3 Days'),
        (7, '7 Days'),
        (14, '14 Days'),
        (30, '30 Days'),
    ]
    
    NIGERIAN_STATES = [
        ('abia', 'Abia'),
        ('adamawa', 'Adamawa'),
        ('akwa_ibom', 'Akwa Ibom'),
        ('anambra', 'Anambra'),
        ('bauchi', 'Bauchi'),
        ('bayelsa', 'Bayelsa'),
        ('benue', 'Benue'),
        ('borno', 'Borno'),
        ('cross_river', 'Cross River'),
        ('delta', 'Delta'),
        ('ebonyi', 'Ebonyi'),
        ('edo', 'Edo'),
        ('ekiti', 'Ekiti'),
        ('enugu', 'Enugu'),
        ('gombe', 'Gombe'),
        ('imo', 'Imo'),
        ('jigawa', 'Jigawa'),
        ('kaduna', 'Kaduna'),
        ('kano', 'Kano'),
        ('katsina', 'Katsina'),
        ('kebbi', 'Kebbi'),
        ('kogi', 'Kogi'),
        ('kwara', 'Kwara'),
        ('lagos', 'Lagos'),
        ('nasarawa', 'Nasarawa'),
        ('niger', 'Niger'),
        ('ogun', 'Ogun'),
        ('ondo', 'Ondo'),
        ('osun', 'Osun'),
        ('oyo', 'Oyo'),
        ('plateau', 'Plateau'),
        ('rivers', 'Rivers'),
        ('sokoto', 'Sokoto'),
        ('taraba', 'Taraba'),
        ('yobe', 'Yobe'),
        ('zamfara', 'Zamfara'),
        ('fct', 'Federal Capital Territory'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    seller = models.ForeignKey(User, on_delete=models.CASCADE, related_name='auctions', null=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='auctions')
    condition = models.ForeignKey(Condition, on_delete=models.PROTECT, related_name='auctions')
    description = models.TextField()
    starting_price = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        validators=[MinValueValidator(0.01)],
        help_text="Starting price in Naira"
    )
    bid_increment = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        validators=[MinValueValidator(0.01)],
        help_text="Minimum bid increment in Naira"
    )
    reserve_price = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        blank=True, 
        null=True,
        validators=[MinValueValidator(0.01)],
        help_text="Optional reserve price in Naira"
    )
    buy_now_price = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        blank=True, 
        null=True,
        validators=[MinValueValidator(0.01)],
        help_text="Buy now price in Naira"
    )
    duration = models.IntegerField(choices=DURATION_CHOICES, default=7)
    state_region = models.CharField(max_length=50, choices=NIGERIAN_STATES)
    city_local_area = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    end_time = models.DateTimeField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_active', 'end_time']),
            models.Index(fields=['category', 'is_active']),
        ]
    
    def __str__(self):
        return self.title
    
    def save(self, *args, **kwargs):
        # Only set end_time if it's not already set and we have a duration
        if not self.end_time and self.duration:
            # Use current time if created_at is not set yet
            base_time = self.created_at if self.created_at else timezone.now()
            self.end_time = base_time + timezone.timedelta(days=self.duration)
        super().save(*args, **kwargs)
    
    @property
    def is_ended(self):
        if self.end_time:
            return timezone.now() > self.end_time
        return False
    
    @property
    def current_bid(self):
        """Get the current highest bid"""
        highest_bid = self.bids.filter(is_winning=True).first()
        if highest_bid:
            return highest_bid.amount
        return self.starting_price
    
    @property
    def total_bids(self):
        """Get total number of bids"""
        return self.bids.count()
    
    @property
    def bidder_count(self):
        """Get number of unique bidders"""
        return self.bids.values('bidder').distinct().count()
    
    def get_bid_history(self):
        """Get all bids ordered by time"""
        return self.bids.all().order_by('-bid_time')
    
    def get_min_next_bid(self):
        """Calculate minimum next bid amount"""
        current_bid = self.current_bid
        if current_bid == self.starting_price:
            return current_bid + self.bid_increment
        return current_bid + self.bid_increment
    
    def is_watchlisted_by(self, user):
        """Check if auction is in user's watchlist"""
        if not user.is_authenticated:
            return False
        return self.watchlisted_by.filter(user=user).exists()

class Shipping(models.Model):
    METHOD_CHOICES = [
        ('pickup_only', 'Pick Up Only'),
        ('buyer_pays', 'Buyer Pays Shipping'),
        ('seller_pays', 'Seller Pays Shipping'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    auction = models.OneToOneField(Auction, on_delete=models.CASCADE, related_name='shipping')
    method = models.CharField(max_length=20, choices=METHOD_CHOICES)
    buyer_amount_to_pay = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=0.00,
        help_text="Shipping cost for buyer in Naira"
    )
    seller_amount_to_pay = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        default=0.00,
        help_text="Shipping cost for seller in Naira"
    )
    
    class Meta:
        verbose_name_plural = "Shipping Options"
    
    def __str__(self):
        return f"Shipping for {self.auction.title}"

class Payment(models.Model):
    METHOD_CHOICES = [
        ('pay_on_delivery', 'Pay on Delivery'),
        ('pay_through_site', 'Pay Through Site'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payer', null=True)
    auction = models.OneToOneField(Auction, on_delete=models.CASCADE, related_name='payment')
    method = models.CharField(max_length=20, choices=METHOD_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    has_paid = models.BooleanField(default=False)
    payment_time = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Payment for {self.auction.title}"

class Photo(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    auction = models.ForeignKey(Auction, on_delete=models.CASCADE, related_name='photos')
    photo1 = models.ImageField(upload_to='auction_photos/', verbose_name="Primary Photo")
    photo2 = models.ImageField(upload_to='auction_photos/', blank=True, null=True)
    photo3 = models.ImageField(upload_to='auction_photos/', blank=True, null=True)
    photo4 = models.ImageField(upload_to='auction_photos/', blank=True, null=True)
    photo5 = models.ImageField(upload_to='auction_photos/', blank=True, null=True)
    photo6 = models.ImageField(upload_to='auction_photos/', blank=True, null=True)
    photo7 = models.ImageField(upload_to='auction_photos/', blank=True, null=True)
    photo8 = models.ImageField(upload_to='auction_photos/', blank=True, null=True)
    photo9 = models.ImageField(upload_to='auction_photos/', blank=True, null=True)
    photo10 = models.ImageField(upload_to='auction_photos/', blank=True, null=True)
    
    class Meta:
        verbose_name_plural = "Photos"
    
    def __str__(self):
        return f"Photos for {self.auction.title}"
    
    def get_photos_list(self):
        """Return a list of all non-null photos"""
        photos = []
        for i in range(1, 11):
            photo_field = getattr(self, f'photo{i}')
            if photo_field:
                photos.append(photo_field)
        return photos
    
    @property
    def primary_photo(self):
        return self.photo1

class Bid(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    auction = models.ForeignKey(Auction, on_delete=models.CASCADE, related_name='bids')
    bidder = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bids')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    previous_amount = models.DecimalField(
        max_digits=12, 
        decimal_places=2, 
        blank=True, 
        null=True,
        help_text="Previous bid amount in the auction"
    )
    bid_time = models.DateTimeField(auto_now_add=True)
    is_winning = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True,null=True)
    updated_at = models.DateTimeField(auto_now=True,null=True)   
    
    class Meta:
        ordering = ['-amount', 'bid_time']
        indexes = [
            models.Index(fields=['auction', 'amount']),
            models.Index(fields=['bidder', 'bid_time']),
        ]
        unique_together = ['auction', 'amount']  # Prevent duplicate bid amounts
    
    def __str__(self):
        return f"₦{self.amount} bid on {self.auction.title} by {self.bidder.get_full_name()}"
    
    def save(self, *args, **kwargs):
        # Set previous_amount before saving
        if not self.previous_amount:
            # Get the previous highest bid for this auction
            previous_bid = Bid.objects.filter(
                auction=self.auction
            ).exclude(id=self.id).order_by('-amount').first()
            
            if previous_bid:
                self.previous_amount = previous_bid.amount
            else:
                self.previous_amount = self.auction.starting_price
        
        # Update winning bid status
        if not self.is_winning:
            # Remove winning status from all other bids in this auction
            Bid.objects.filter(auction=self.auction, is_winning=True).update(is_winning=False)
            # Set this as winning bid if it's the highest
            highest_bid = Bid.objects.filter(auction=self.auction).order_by('-amount').first()
            if highest_bid and highest_bid.id == self.id:
                self.is_winning = True
        
        super().save(*args, **kwargs)
    
    @property
    def bid_increment(self):
        """Calculate the bid increment from previous amount"""
        if self.previous_amount:
            return self.amount - self.previous_amount
        return self.amount - self.auction.starting_price

class Watchlist(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    auction = models.ForeignKey(Auction, on_delete=models.CASCADE, related_name='watchlisted_by')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='watchlist_items')
    added_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['auction', 'user']
        ordering = ['-added_at']
        verbose_name_plural = "Watchlist items"
    
    def __str__(self):
        return f"{self.user.get_full_name()} watching {self.auction.title}"