from django.shortcuts import get_object_or_404
from django.utils.timezone import localdate
from auctions.models import Auction
from users.models import UserVerification

def get_seller_details_by_auction_id(auction_id):
    auction = get_object_or_404(Auction, id=auction_id)
    seller = auction.seller

    # Check if seller is verified
    verification = UserVerification.objects.filter(
        user=seller, status="approved"
    ).order_by('-submitted_at').first()

    # Count seller auctions
    total_auctions = Auction.objects.filter(seller=seller).count()

    # Completed auctions for success rate
    completed_auctions = Auction.objects.filter(
        seller=seller, is_active=False
    ).count()

    success_rate = (
        int((completed_auctions / total_auctions) * 100)
        if total_auctions > 0 else 0
    )

    return {
        "name": f"{seller.first_name} {seller.last_name}",
        "rating": 4.5,                   # placeholder until rating system is built
        "reviews": 0,                    # placeholder
        "verified": bool(verification),  # seller verified or not
        "memberSince": seller.date_joined.year,
        "totalAuctions": total_auctions,
        "successRate": success_rate,
    }
