# online_auction/profiles/models.py
from django.db import models, transaction
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
import uuid

User = get_user_model()

class UserProfile(models.Model):
    """Extended user profile information"""
    GENDER_CHOICES = [
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    profile_picture = models.ImageField(upload_to='profile_pictures/', null=True, blank=True, default=None)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True, null=True)
    location = models.CharField(max_length=255, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    is_seller_verified = models.BooleanField(default=False)
    seller_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.00)
    total_reviews = models.PositiveIntegerField(default=0)

    # NEW: classification/status stored for easy frontend consumption
    SELLER_STATUS_CHOICES = [
        ('good', 'Good'),
        ('poor', 'Poor'),
        ('neutral', 'Neutral'),
        ('average', 'Average'),
    ]
    seller_status = models.CharField(max_length=10, choices=SELLER_STATUS_CHOICES, default='average')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "user_profiles"
        verbose_name = "User Profile"
        verbose_name_plural = "User Profiles"

    def __str__(self):
        return f"Profile of {self.user.get_full_name()}"

    @property
    def full_name(self):
        return self.user.get_full_name()

    @property
    def email(self):
        return self.user.email

    @property
    def phone_number(self):
        return self.user.phone_number

    @property
    def join_date(self):
        return self.user.date_joined.strftime("%B %Y")


class UserFeedback(models.Model):
    """Feedback/reviews for users"""
    FEEDBACK_TYPES = [
        ('positive', 'Positive'),
        ('negative', 'Negative'),
        ('neutral', 'Neutral'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='feedbacks')
    reviewer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='given_feedbacks')
    rating = models.PositiveSmallIntegerField(choices=[(1,'1'),(2,'2'),(3,'3'),(4,'4'),(5,'5')])
    comment = models.TextField(max_length=1000)
    feedback_type = models.CharField(max_length=10, choices=FEEDBACK_TYPES, default='positive')
    is_visible = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "user_feedbacks"
        ordering = ['-created_at']
        verbose_name = "User Feedback"
        verbose_name_plural = "User Feedbacks"
        unique_together = ['user', 'reviewer']

    def __str__(self):
        return f"Feedback for {self.user.email} by {self.reviewer.email}"

    def save(self, *args, **kwargs):
        # Classify feedback_type based on rating (1-2 negative, 3 neutral, 4-5 positive)
        if self.rating >= 4:
            self.feedback_type = 'positive'
        elif self.rating <= 2:
            self.feedback_type = 'negative'
        else:
            self.feedback_type = 'neutral'
        
        # Save instance (create or update)
        super().save(*args, **kwargs)

        # After saving, update user's aggregated rating and counts
        try:
            # Use transaction to avoid race-conditions in concurrent writes
            with transaction.atomic():
                self.update_user_rating()
        except Exception:
            # don't raise to avoid surfacing internal race failures to clients
            pass

    def update_user_rating(self):
        """Update the user's average rating, counts, and status."""
        # Only consider visible feedbacks
        user_feedbacks = UserFeedback.objects.filter(user=self.user, is_visible=True)
        total_feedbacks = user_feedbacks.count()

        positive_count = user_feedbacks.filter(feedback_type='positive').count()
        negative_count = user_feedbacks.filter(feedback_type='negative').count()
        neutral_count = user_feedbacks.filter(feedback_type='neutral').count()

        if total_feedbacks > 0:
            average_rating = user_feedbacks.aggregate(avg_rating=models.Avg('rating'))['avg_rating'] or 0
        else:
            average_rating = 0

        # Determine seller status by your rules:
        # 1) If negative > positive -> poor
        # 2) Else if positive >= 10 -> good
        # 3) Else if positive == negative -> neutral
        # 4) Else -> average (fallback)
        if negative_count > positive_count:
            status = 'poor'
        elif positive_count >= 10:
            status = 'good'
        elif positive_count == negative_count:
            status = 'neutral'
        else:
            status = 'average'

        # Update (or create) the user profile
        profile, _ = UserProfile.objects.get_or_create(user=self.user)
        profile.seller_rating = round(average_rating or 0, 2)
        profile.total_reviews = total_feedbacks
        profile.seller_status = status
        profile.save()

