from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from django.utils import timezone
from .models import (
    Category, Condition, Auction, Shipping, 
    Payment, Photo, Bid, Watchlist
)

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'icon', 'auction_count', 'created_display']
    list_filter = ['name']
    search_fields = ['name', 'icon']
    readonly_fields = ['id', 'created_display']
    fieldsets = (
        ('Basic Information', {
            'fields': ('id', 'name', 'icon')
        }),
    )
    
    def auction_count(self, obj):
        return obj.auctions.count()
    auction_count.short_description = 'Total Auctions'
    
    def created_display(self, obj):
        return "Auto-generated UUID"
    created_display.short_description = 'ID Type'

@admin.register(Condition)
class ConditionAdmin(admin.ModelAdmin):
    list_display = ['get_status_display', 'auction_count']
    readonly_fields = ['id']
    
    def auction_count(self, obj):
        return obj.auctions.count()
    auction_count.short_description = 'Total Auctions'

class ShippingInline(admin.StackedInline):
    model = Shipping
    extra = 0
    fields = ['method', 'buyer_amount_to_pay', 'seller_amount_to_pay']

class PaymentInline(admin.StackedInline):
    model = Payment
    extra = 0
    readonly_fields = ['payment_time', 'created_at', 'updated_at']
    fields = ['user', 'method', 'status', 'has_paid', 'payment_time']

class PhotoInline(admin.TabularInline):
    model = Photo
    extra = 1
    fields = ['photo1', 'photo2', 'photo3', 'photo4', 'photo5']
    readonly_fields = ['primary_photo_display']

    def primary_photo_display(self, obj):
        if obj.photo1:
            return format_html('<img src="{}" width="50" height="50" />', obj.photo1.url)
        return "No primary photo"
    primary_photo_display.short_description = 'Primary Photo'

class BidInline(admin.TabularInline):
    model = Bid
    extra = 0
    readonly_fields = ['bid_time', 'bid_increment_display', 'is_winning']
    fields = ['bidder', 'amount', 'previous_amount', 'bid_increment_display', 'is_winning', 'bid_time']
    
    def bid_increment_display(self, obj):
        return f"₦{obj.bid_increment:,.2f}"
    bid_increment_display.short_description = 'Bid Increment'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('bidder').order_by('-amount')

@admin.register(Auction)
class AuctionAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'category', 'condition_display', 'current_price', 
        'state_region','seller', 'is_active', 'time_remaining', 'total_bids_display',
        'created_at'
    ]
    list_filter = [
        'category', 'condition', 'state_region', 'is_active', 
        'created_at', 'duration','seller'
    ]
    search_fields = ['title', 'description', 'city_local_area']
    readonly_fields = [
        'id', 'created_at', 'updated_at', 'end_time', 
        'is_ended', 'current_bid_display', 'total_bids_display',
        'bidder_count_display', 'time_remaining'
    ]
    date_hierarchy = 'created_at'
    inlines = [ShippingInline, PaymentInline, PhotoInline, BidInline]
    fieldsets = (
        ('Basic Information', {
            'fields': (
                'id', 'title', 'category', 'condition', 'description','seller',
            )
        }),
        ('Pricing', {
            'fields': (
                'starting_price', 'bid_increment', 'reserve_price', 
                'buy_now_price', 'current_bid_display'
            )
        }),
        ('Duration & Status', {
            'fields': (
                'duration', 'is_active', 'is_ended', 'time_remaining',
                'total_bids_display', 'bidder_count_display'
            )
        }),
        ('Location', {
            'fields': ('state_region', 'city_local_area')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'end_time'),
            'classes': ('collapse',)
        }),
    )
    
    def condition_display(self, obj):
        return obj.condition.get_status_display()
    condition_display.short_description = 'Condition'
    
    def current_price(self, obj):
        return f"₦{obj.current_bid:,.2f}"
    current_price.short_description = 'Current Price'
    
    def current_bid_display(self, obj):
        return f"₦{obj.current_bid:,.2f}"
    current_bid_display.short_description = 'Current Bid'
    
    def total_bids_display(self, obj):
        return obj.total_bids
    total_bids_display.short_description = 'Total Bids'
    
    def bidder_count_display(self, obj):
        return obj.bidder_count
    bidder_count_display.short_description = 'Unique Bidders'
    
    def time_remaining(self, obj):
        if obj.end_time:
            if obj.is_ended:
                return "Ended"
            remaining = obj.end_time - timezone.now()
            days = remaining.days
            hours = remaining.seconds // 3600
            return f"{days}d {hours}h"
        return "Not set"
    time_remaining.short_description = 'Time Left'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'category', 'condition'
        ).prefetch_related('bids')

@admin.register(Shipping)
class ShippingAdmin(admin.ModelAdmin):
    list_display = [
        'auction_title', 'method_display', 'buyer_amount_display', 
        'seller_amount_display'
    ]
    list_filter = ['method']
    search_fields = ['auction__title']
    readonly_fields = ['id', 'auction_link_display']
    fieldsets = (
        ('Auction Information', {
            'fields': ('id', 'auction', 'auction_link_display')
        }),
        ('Shipping Details', {
            'fields': ('method', 'buyer_amount_to_pay', 'seller_amount_to_pay')
        }),
    )
    
    def auction_title(self, obj):
        return obj.auction.title
    auction_title.short_description = 'Auction'
    
    def method_display(self, obj):
        return obj.get_method_display()
    method_display.short_description = 'Shipping Method'
    
    def buyer_amount_display(self, obj):
        return f"₦{obj.buyer_amount_to_pay:,.2f}"
    buyer_amount_display.short_description = 'Buyer Pays'
    
    def seller_amount_display(self, obj):
        return f"₦{obj.seller_amount_to_pay:,.2f}"
    seller_amount_display.short_description = 'Seller Pays'
    
    def auction_link_display(self, obj):
        if obj.auction and obj.auction.id:
            url = reverse('admin:auctions_auction_change', args=[obj.auction.id])
            return format_html('<a href="{}">{}</a>', url, obj.auction.title)
        return "No auction linked"
    auction_link_display.short_description = 'Auction Link'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('auction')

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = [
        'auction_title', 'user_display', 'method_display', 'status_display', 
        'has_paid_display', 'payment_time', 'created_at'
    ]
    list_filter = ['method', 'status', 'has_paid', 'created_at']
    search_fields = ['auction__title', 'user__username', 'user__email']
    readonly_fields = [
        'id', 'created_at', 'updated_at', 'auction_link_display',
        'user_link_display', 'payment_status_display'
    ]
    fieldsets = (
        ('Relationship Information', {
            'fields': ('id', 'auction', 'user', 'auction_link_display', 'user_link_display')
        }),
        ('Payment Details', {
            'fields': (
                'method', 'status', 'has_paid', 'payment_time',
                'payment_status_display'
            )
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def auction_title(self, obj):
        return obj.auction.title
    auction_title.short_description = 'Auction'
    
    def user_display(self, obj):
        return obj.user.get_full_name() if obj.user else "No User"
    user_display.short_description = 'User'
    
    def method_display(self, obj):
        return obj.get_method_display()
    method_display.short_description = 'Payment Method'
    
    def status_display(self, obj):
        return obj.get_status_display()
    status_display.short_description = 'Status'
    
    def has_paid_display(self, obj):
        return "Yes" if obj.has_paid else "No"
    has_paid_display.short_description = 'Paid'
    
    def auction_link_display(self, obj):
        if obj.auction and obj.auction.id:
            url = reverse('admin:auctions_auction_change', args=[obj.auction.id])
            return format_html('<a href="{}">{}</a>', url, obj.auction.title)
        return "No auction linked"
    auction_link_display.short_description = 'Auction Link'
    
    def user_link_display(self, obj):
        if obj.user and obj.user.id:
            url = reverse('admin:users_user_change', args=[obj.user.id])
            return format_html('<a href="{}">{}</a>', url, obj.user.get_full_name())
        return "No user linked"
    user_link_display.short_description = 'User Link'
    
    def payment_status_display(self, obj):
        if obj.has_paid:
            return format_html(
                '<span style="color: green; font-weight: bold;">✓ Payment Completed</span>'
            )
        else:
            return format_html(
                '<span style="color: orange; font-weight: bold;">Pending Payment</span>'
            )
    payment_status_display.short_description = 'Payment Status'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('auction', 'user')

@admin.register(Photo)
class PhotoAdmin(admin.ModelAdmin):
    list_display = [
        'auction_title', 'primary_photo_display', 'total_photos', 
        'created_display'
    ]
    search_fields = ['auction__title']
    readonly_fields = [
        'id', 'auction_link_display', 'primary_photo_display', 
        'photo_gallery_display'
    ]
    fieldsets = (
        ('Auction Information', {
            'fields': ('id', 'auction', 'auction_link_display')
        }),
        ('Primary Photo', {
            'fields': ('photo1', 'primary_photo_display')
        }),
        ('Additional Photos', {
            'fields': (
                'photo2', 'photo3', 'photo4', 'photo5',
                'photo6', 'photo7', 'photo8', 'photo9', 'photo10',
            ),
            'classes': ('collapse',)
        }),
        ('Photo Gallery Preview', {
            'fields': ('photo_gallery_display',),
            'classes': ('collapse',)
        }),
    )
    
    def auction_title(self, obj):
        return obj.auction.title
    auction_title.short_description = 'Auction'
    
    def primary_photo_display(self, obj):
        if obj.photo1:
            return format_html(
                '<img src="{}" width="100" height="100" style="object-fit: cover;" />',
                obj.photo1.url
            )
        return "No primary photo"
    primary_photo_display.short_description = 'Primary Photo'
    
    def total_photos(self, obj):
        return len(obj.get_photos_list())
    total_photos.short_description = 'Total Photos'
    
    def created_display(self, obj):
        return "Auto-generated UUID"
    created_display.short_description = 'ID Type'
    
    def auction_link_display(self, obj):
        if obj.auction and obj.auction.id:
            url = reverse('admin:auctions_auction_change', args=[obj.auction.id])
            return format_html('<a href="{}">{}</a>', url, obj.auction.title)
        return "No auction linked"
    auction_link_display.short_description = 'Auction Link'
    
    def photo_gallery_display(self, obj):
        photos = obj.get_photos_list()
        if not photos:
            return "No photos available"
        
        html = '<div style="display: flex; flex-wrap: wrap; gap: 10px;">'
        for photo in photos:
            html += f'<img src="{photo.url}" width="80" height="80" style="object-fit: cover;" />'
        html += '</div>'
        return format_html(html)
    photo_gallery_display.short_description = 'Photo Gallery'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('auction')

@admin.register(Bid)
class BidAdmin(admin.ModelAdmin):
    list_display = [
        'auction_title', 'bidder_username', 'amount_display', 
        'previous_amount_display', 'bid_increment_display', 
        'is_winning_display', 'bid_time'
    ]
    list_filter = ['is_winning', 'bid_time', 'auction__category']
    search_fields = ['bidder__username', 'auction__title']
    readonly_fields = [
        'id', 'bid_time', 'bid_increment_display', 
        'auction_link_display', 'bidder_link_display'
    ]
    fieldsets = (
        ('Bid Information', {
            'fields': ('id', 'auction', 'bidder', 'auction_link_display', 'bidder_link_display')
        }),
        ('Bid Details', {
            'fields': (
                'amount', 'previous_amount', 'bid_increment_display',
                'is_winning', 'bid_time'
            )
        }),
    )
    
    def auction_title(self, obj):
        return obj.auction.title
    auction_title.short_description = 'Auction'
    
    def bidder_username(self, obj):
        return obj.bidder.get_full_name()
    bidder_username.short_description = 'Bidder'
    
    def amount_display(self, obj):
        return f"₦{obj.amount:,.2f}"
    amount_display.short_description = 'Bid Amount'
    
    def previous_amount_display(self, obj):
        if obj.previous_amount:
            return f"₦{obj.previous_amount:,.2f}"
        return "Starting Price"
    previous_amount_display.short_description = 'Previous Amount'
    
    def bid_increment_display(self, obj):
        return f"₦{obj.bid_increment:,.2f}"
    bid_increment_display.short_description = 'Bid Increment'
    
    def is_winning_display(self, obj):
        if obj.is_winning:
            return format_html(
                '<span style="color: green; font-weight: bold;">✓ WINNING</span>'
            )
        return "No"
    is_winning_display.short_description = 'Winning Bid'
    
    def auction_link_display(self, obj):
        if obj.auction and obj.auction.id:
            url = reverse('admin:auctions_auction_change', args=[obj.auction.id])
            return format_html('<a href="{}">{}</a>', url, obj.auction.title)
        return "No auction linked"
    auction_link_display.short_description = 'Auction Link'
    
    def bidder_link_display(self, obj):
        if obj.bidder and obj.bidder.id:
            url = reverse('admin:users_user_change', args=[obj.bidder.id])
            return format_html('<a href="{}">{}</a>', url, obj.bidder.get_full_name())
        return "No bidder linked"
    bidder_link_display.short_description = 'Bidder Link'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('auction', 'bidder')

@admin.register(Watchlist)
class WatchlistAdmin(admin.ModelAdmin):
    list_display = ['auction_title', 'user_username', 'added_at']
    list_filter = ['added_at']
    search_fields = ['user__username', 'auction__title']
    readonly_fields = ['id', 'added_at', 'auction_link_display', 'user_link_display']
    fieldsets = (
        ('Watchlist Information', {
            'fields': ('id', 'auction', 'user', 'auction_link_display', 'user_link_display', 'added_at')
        }),
    )
    
    def auction_title(self, obj):
        return obj.auction.title
    auction_title.short_description = 'Auction'
    
    def user_username(self, obj):
        return obj.user.get_full_name()
    user_username.short_description = 'User'
    
    def auction_link_display(self, obj):
        if obj.auction and obj.auction.id:
            url = reverse('admin:auctions_auction_change', args=[obj.auction.id])
            return format_html('<a href="{}">{}</a>', url, obj.auction.title)
        return "No auction linked"
    auction_link_display.short_description = 'Auction Link'
    
    def user_link_display(self, obj):
        if obj.user and obj.user.id:
            url = reverse('admin:users_user_change', args=[obj.user.id])
            return format_html('<a href="{}">{}</a>', url, obj.user.get_full_name())
        return "No user linked"
    user_link_display.short_description = 'User Link'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('auction', 'user')

# Admin site customization
admin.site.site_header = "Auction System Administration"
admin.site.site_title = "Auction System Admin"
admin.site.index_title = "Welcome to Auction System Administration"