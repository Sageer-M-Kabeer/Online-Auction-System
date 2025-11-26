# users/utils.py
from django.core.mail import send_mail
from django.conf import settings

def send_otp_email(user):
    subject = "Verify your online Account"
    message = f"Hello {user.first_name},\n\nYour OTP for email verification is: {user.email_otp}\n\nThank you!"
    
    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False
    )
    
def send_password_reset_email(user, otp_code):
    subject = "Jiji Password Reset OTP"
    message = f"Hello {user.first_name},\n\nYour OTP for password reset is: {otp_code}\n\nThank you!"
    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False
    )