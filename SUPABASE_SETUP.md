
# Supabase Backend Setup for CodeVerse

## Free AI & Machine Learning for Kids Workshop

The workshop registration page submits directly to Formspree form `maeewldq`; this form does not use Supabase or the API server. To receive notifications at `thestembee@gmail.com`, verify the address in Formspree and set it as the form's email notification recipient. The page displays the five-place limit, but direct Formspree submissions do not enforce seat capacity.

## 1. Database Tables

### Create these tables in your Supabase database:

#### Users Table
```sql
CREATE TABLE users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'student',
  age INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users can read and update their own data
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);
```

#### Courses Table
```sql
CREATE TABLE courses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  age_group TEXT NOT NULL,
  teacher_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

-- Anyone can read courses
CREATE POLICY "Anyone can view courses" ON courses
  FOR SELECT USING (true);
```

#### Trial Requests Table
```sql
CREATE TABLE trial_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  course_id TEXT NOT NULL,
  course_name TEXT NOT NULL,
  phone TEXT,
  message TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE trial_requests ENABLE ROW LEVEL SECURITY;

-- Only authenticated users can create trial requests
CREATE POLICY "Anyone can create trial requests" ON trial_requests
  FOR INSERT WITH CHECK (true);
```

#### Trial Bookings Table
```sql
CREATE TABLE trial_bookings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  grade TEXT NOT NULL,
  date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  time_zone TEXT DEFAULT 'UTC',
  zoom_link TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE trial_bookings ENABLE ROW LEVEL SECURITY;

-- Anyone can create trial bookings
CREATE POLICY "Anyone can create trial bookings" ON trial_bookings
  FOR INSERT WITH CHECK (true);

-- Anyone can read trial bookings (for admin)
CREATE POLICY "Anyone can view trial bookings" ON trial_bookings
  FOR SELECT USING (true);
```

## 2. Insert Sample Course Data

```sql
INSERT INTO courses (title, description, difficulty, age_group, teacher_name) VALUES
('Beginner Bee', 'Perfect introduction to coding for young minds', 'Beginner', '6-8 years', 'Ms. Sarah'),
('Junior Coder', 'Build amazing projects and develop problem-solving skills', 'Intermediate', '9-12 years', 'Mr. Alex'),
('Pro Coder', 'Master advanced programming concepts', 'Advanced', '13-16 years', 'Dr. Emily'),
('Master Builder', 'Create complex applications and games', 'Expert', '16+ years', 'Prof. David'),
('Explorer Dev', 'Explore cutting-edge technologies', 'Intermediate', '12-15 years', 'Ms. Lisa'),
('AI & Machine Learning', 'Dive into artificial intelligence', 'Advanced', '14+ years', 'Dr. Michael'),
('Game Development', 'Create your own video games', 'Intermediate', '10-16 years', 'Mr. Jake'),
('Web Development', 'Build websites and web applications', 'Intermediate', '12+ years', 'Ms. Rachel');
```

## 3. Edge Functions

### Create these edge functions in Supabase:

#### Send Trial Email Function
Create: `supabase/functions/send-trial-email/index.ts`

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email, name, courseName, courseId } = await req.json()
    
    const SENDGRID_API_KEY = Deno.env.get('SENDGRID_API_KEY')
    
    if (!SENDGRID_API_KEY) {
      throw new Error('SendGrid API key not configured')
    }

    const emailData = {
      personalizations: [{
        to: [{ email: email, name: name }],
        subject: `🐝 Your Free Trial Class for ${courseName} is Ready!`
      }],
      from: { email: 'support@codeverse.com', name: 'CodeVerse Team' },
      content: [{
        type: 'text/html',
        value: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #ff6b35, #f7931e); padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0;">🐝 Welcome to CodeVerse!</h1>
            </div>
            
            <div style="padding: 30px; background: #f8f9fa;">
              <h2 style="color: #333;">Hi ${name}!</h2>
              
              <p style="font-size: 16px; line-height: 1.6; color: #555;">
                Thank you for registering for a free trial class! We're excited to have you join our coding community.
              </p>
              
              <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff6b35;">
                <h3 style="color: #ff6b35; margin-top: 0;">Your Trial Class Details:</h3>
                <p><strong>Course:</strong> ${courseName}</p>
                <p><strong>Trial Link:</strong> <a href="https://codeverse.com/join/${courseId}" style="color: #ff6b35;">Join Your Class</a></p>
              </div>
              
              <p style="font-size: 16px; line-height: 1.6; color: #555;">
                Our team will contact you within 24 hours to schedule your free trial session. Get ready to start your coding journey!
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://codeverse.com/join/${courseId}" 
                   style="background: linear-gradient(135deg, #ff6b35, #f7931e); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block;">
                  Start Your Trial Class
                </a>
              </div>
              
              <p style="font-size: 14px; color: #777; margin-top: 30px;">
                Questions? Reply to this email or contact us at 
                <a href="mailto:support@codeverse.com" style="color: #ff6b35;">support@codeverse.com</a>
              </p>
            </div>
            
            <div style="background: #333; color: white; padding: 20px; text-align: center;">
              <p style="margin: 0; font-size: 14px;">© 2024 CodeVerse. Happy Coding! 🚀</p>
            </div>
          </div>
        `
      }]
    }

    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SENDGRID_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailData),
    })

    if (!response.ok) {
      throw new Error(`SendGrid API error: ${response.status}`)
    }

    return new Response(
      JSON.stringify({ success: true }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
```

#### BeeBot Chat Function
Create: `supabase/functions/beebot-chat/index.ts`

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { message } = await req.json()
    
    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')
    
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured')
    }

    const prompt = `You are BeeBot 🐝, a friendly coding assistant for kids and teens learning programming at CodeVerse. 

    Context: CodeVerse offers coding courses for ages 6-18+:
    - Beginner Bee (6-8 years): Visual programming, basic concepts
    - Junior Coder (9-12 years): Text-based coding, problem solving
    - Pro Coder (13-16 years): Advanced programming concepts
    - Master Builder (16+ years): Complex applications and games
    - Explorer Dev (12-15 years): Cutting-edge technologies
    - AI & Machine Learning (14+ years): Artificial intelligence
    - Game Development (10-16 years): Video game creation
    - Web Development (12+ years): Websites and web apps

    Guidelines:
    - Be encouraging, friendly, and age-appropriate 
    - Use simple explanations for coding concepts
    - Include relevant emojis (especially 🐝)
    - Recommend appropriate courses when asked
    - Help with basic coding questions
    - Keep responses concise but helpful

    User question: ${message}

    Respond as BeeBot:`

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      }),
    })

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`)
    }

    const data = await response.json()
    const botResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't process that request. Try asking me something else! 🐝"

    return new Response(
      JSON.stringify({ response: botResponse }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
```

## 4. Environment Variables & Secrets

Add these secrets in Supabase Dashboard > Settings > Secrets:

- `SENDGRID_API_KEY`: Your SendGrid API key
- `GEMINI_API_KEY`: Your Google Gemini API key

## 5. Authentication Setup

In Supabase Dashboard > Authentication > Settings:

1. **Enable Email Authentication**
2. **Enable Google OAuth**:
   - Add your Google OAuth credentials
   - Set redirect URLs: `https://your-domain.com/`

## 6. Environment Variables for Frontend

Add these to your project environment:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 7. Deploy Edge Functions

```bash
# Deploy functions
supabase functions deploy send-trial-email
supabase functions deploy beebot-chat
```

## 8. Testing

1. Test user registration and login
2. Test course data loading
3. Test trial request submission and email sending
4. Test BeeBot chat functionality

That's it! Your CodeVerse backend is now fully configured with Supabase.
```
