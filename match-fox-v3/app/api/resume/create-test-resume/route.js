import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import supabase from '@/lib/supabase/client';

export async function POST(req) {
  try {
    const user = await currentUser();
    const userId = user?.id;
    
    if (!userId) {
      return NextResponse.json({ state: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user exists
    const { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    if (userError || !userRecord) {
      return NextResponse.json({ state: false, error: 'User not found' }, { status: 403 });
    }

    // Create test resume data
    const testResume = {
      user_id: userId,
      title: 'Sample Resume',
      file_name: 'sample-resume.pdf',
      file_type: 'PDF',
      html_content: `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; margin: 40px; }
              h1 { color: #333; border-bottom: 2px solid #333; }
              h2 { color: #666; margin-top: 20px; }
              .section { margin-bottom: 20px; }
              .contact { background: #f5f5f5; padding: 15px; border-radius: 5px; }
            </style>
          </head>
          <body>
            <h1>John Doe</h1>
            <div class="contact">
              <p>📧 john.doe@email.com</p>
              <p>📱 (555) 123-4567</p>
              <p>📍 New York, NY</p>
            </div>
            
            <div class="section">
              <h2>Professional Summary</h2>
              <p>Experienced software developer with 5+ years of expertise in web development, 
              specializing in React, Node.js, and modern JavaScript frameworks. 
              Passionate about creating user-friendly applications and solving complex problems.</p>
            </div>
            
            <div class="section">
              <h2>Skills</h2>
              <ul>
                <li>JavaScript (ES6+)</li>
                <li>React.js & Next.js</li>
                <li>Node.js & Express</li>
                <li>HTML5 & CSS3</li>
                <li>Git & GitHub</li>
                <li>RESTful APIs</li>
              </ul>
            </div>
            
            <div class="section">
              <h2>Experience</h2>
              <h3>Senior Frontend Developer - Tech Corp</h3>
              <p><em>2022 - Present</em></p>
              <ul>
                <li>Led development of 3 major web applications</li>
                <li>Mentored junior developers</li>
                <li>Improved application performance by 40%</li>
              </ul>
            </div>
          </body>
        </html>
      `,
      content: {
        sections: [
          {
            type: 'header',
            data: {
              name: 'John Doe',
              email: 'john.doe@email.com',
              phone: '(555) 123-4567',
              location: 'New York, NY'
            }
          },
          {
            type: 'summary',
            data: {
              text: 'Experienced software developer with 5+ years of expertise in web development, specializing in React, Node.js, and modern JavaScript frameworks.'
            }
          },
          {
            type: 'skills',
            data: {
              skills: ['JavaScript', 'React.js', 'Node.js', 'HTML5', 'CSS3', 'Git']
            }
          }
        ]
      },
      template_id: 'template1',
      is_active: true
    };

    // Insert the test resume
    const { data: insertedResume, error: insertError } = await supabase
      .from('resumes')
      .insert([testResume])
      .select()
      .single();

    if (insertError) {
      console.error('Insert error:', insertError);
      return NextResponse.json({ 
        state: false, 
        error: 'Failed to create test resume',
        details: insertError 
      }, { status: 500 });
    }

    return NextResponse.json({ 
      state: true, 
      data: insertedResume,
      message: 'Test resume created successfully' 
    }, { status: 200 });
    
  } catch (err) {
    console.error('Unexpected error:', err);
    return NextResponse.json({ 
      state: false, 
      error: 'Internal Server Error',
      details: err.message 
    }, { status: 500 });
  }
} 