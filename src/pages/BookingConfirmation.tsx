// src/pages/BookingConfirmation.jsx
import { Calendar, Clock, User, Mail, Phone, CheckCircle, Link as LinkIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { useLocation, useNavigate } from 'react-router-dom';

const BookingConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // booking details passed from BookTrial
  const booking = location.state || {};

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-yellow-50 to-orange-50">
      <Navigation />
      <div className="flex-grow flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        
        <Card className="w-full max-w-lg shadow-xl border border-orange-200 bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-3" />
            <CardTitle className="text-2xl font-extrabold text-gray-800">
              Booking Confirmed!
            </CardTitle>
            <p className="text-gray-600 mt-2 font-medium">
              Thank you for choosing <span className="text-orange-500 font-semibold">STEMbee!</span>
            </p>
            <p className="text-gray-600 text-sm mt-1">
              You’ll soon receive an email and WhatsApp message with your class details and Zoom link.
            </p>
            <p className="text-gray-700 font-medium mt-4">
              Here are your booking details:
            </p>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3 text-gray-700">
              <User className="w-5 h-5 text-gray-500" />
              <span className="font-medium">{booking.name || 'N/A'}</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-700">
              <Mail className="w-5 h-5 text-gray-500" />
              <span className="font-medium">{booking.email || 'N/A'}</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-700">
              <Phone className="w-5 h-5 text-gray-500" />
              <span className="font-medium">{booking.phone || 'N/A'}</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-700">
              <Calendar className="w-5 h-5 text-gray-500" />
              <span className="font-medium">{booking.date || 'N/A'}</span>
            </div>
            <div className="flex items-center space-x-3 text-gray-700">
              <Clock className="w-5 h-5 text-gray-500" />
              <span className="font-medium">{booking.time || 'N/A'}</span>
            </div>
            {booking.zoomLink && (
              <div className="flex items-center space-x-3 text-gray-700">
                <LinkIcon className="w-5 h-5 text-gray-500" />
                <a
                  href={booking.zoomLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-orange-600 underline break-all"
                >
                  Join Zoom Class
                </a>
              </div>
            )}

            <div className="flex justify-center space-x-4 mt-6">
              <Button onClick={() => navigate('/')} className="bg-orange-500 hover:bg-orange-600">
                Back to Home
              </Button>
              <Button variant="outline" onClick={() => navigate('/book-trial')}>
                Book Another Trial
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default BookingConfirmation;
