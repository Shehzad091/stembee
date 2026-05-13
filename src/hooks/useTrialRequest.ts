
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from '@/components/ui/use-toast';

interface TrialRequestData {
  email: string;
  name: string;
  course_id: string;
  course_name: string;
  phone?: string;
  message?: string;
}

export const useTrialRequest = () => {
  const [loading, setLoading] = useState(false);

  const submitTrialRequest = async (data: TrialRequestData) => {
    try {
      setLoading(true);

      // Save to Firestore trial_requests collection equivalent
      const { error: insertError } = await supabase
        .from('trial_requests')
        .insert([
          {
            ...data,
            created_at: new Date().toISOString(),
            status: 'pending',
          },
        ]);

      if (insertError) throw insertError;

      // Call edge function to send email
      const { error: emailError } = await supabase.functions.invoke('send-trial-email', {
        body: {
          email: data.email,
          name: data.name,
          courseName: data.course_name,
          courseId: data.course_id,
        },
      });

      if (emailError) {
        console.error('Email sending failed:', emailError);
        // Don't throw - registration was successful even if email failed
        toast({
          title: "Registration Successful!",
          description: "We'll contact you soon about your free trial class.",
        });
      } else {
        toast({
          title: "Registration Successful!",
          description: "Check your email for your free trial class details.",
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Trial request error:', error);
      toast({
        title: "Registration Failed",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  return { submitTrialRequest, loading };
};
