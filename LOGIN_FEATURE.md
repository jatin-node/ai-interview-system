# AI Interview System - Login Feature

A production-style authentication system for Next.js 14 using TypeScript and Tailwind CSS.

## Project Structure

```
ai-interview-system/
├── app/
│   ├── login/
│   │   └── page.tsx          # Login page
│   ├── dashboard/
│   │   └── page.tsx          # Protected dashboard page
│   ├── layout.tsx
│   ├── page.tsx              # Redirects to /login
│   └── globals.css
├── components/
│   └── auth/
│       └── LoginForm.tsx      # Reusable login form component
├── services/
│   └── authService.ts        # Authentication API service
├── types/
│   └── auth.ts              # TypeScript type definitions
├── lib/
│   └── api.ts               # API utility functions
└── package.json
```

## Features

### Authentication
- Email and password login
- Form validation (email format, required fields)
- API integration with POST `/auth/login`
- Credentials-based authentication (cookies)
- Error handling and user feedback

### User Experience
- Centered card layout with responsive design
- Loading state with spinner on login button
- Real-time validation error messages
- Error alerts for failed login attempts
- Smooth redirect to dashboard on success

### Architecture
- Clean separation of concerns (pages, components, services)
- TypeScript for type safety
- Tailwind CSS for styling
- Next.js 14 App Router
- Client-side form handling
- Server-side redirects

## Setup & Configuration

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

The API base URL defaults to `http://localhost:8000` if not specified.

### API Requirements

Your backend API should implement the following endpoint:

**Login Endpoint**
```
POST /auth/login
Content-Type: application/json
Credentials: include

Request Body:
{
  "email": "user@example.com",
  "password": "password123"
}

Success Response (200):
{
  "success": true,
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "User Name"
  }
}

Error Response (400-500):
{
  "success": false,
  "message": "Invalid credentials"
}
```

## File Descriptions

### [types/auth.ts](types/auth.ts)
TypeScript interfaces for authentication:
- `LoginCredentials`: Email and password input
- `LoginResponse`: API response structure
- `AuthError`: Error handling

### [lib/api.ts](lib/api.ts)
Generic API fetch utility:
- `apiFetch()`: Wrapper around fetch with automatic headers and credentials
- Handles JSON parsing and error responses
- Configurable credential inclusion

### [services/authService.ts](services/authService.ts)
Authentication service methods:
- `login()`: Submit credentials and handle response
- `logout()`: Clear session
- `getCurrentUser()`: Fetch current user info

### [components/auth/LoginForm.tsx](components/auth/LoginForm.tsx)
Reusable login form component:
- Email and password inputs
- Real-time validation
- Error message display
- Loading state management
- Form submission handling

### [app/login/page.tsx](app/login/page.tsx)
Login page:
- Centered layout
- Branded header
- Card-based form layout
- Sign-up link placeholder

### [app/dashboard/page.tsx](app/dashboard/page.tsx)
Protected dashboard page:
- Header with logout button
- Sample content structure
- Logout functionality

## Usage

### Basic Login Flow

1. User navigates to `/` which redirects to `/login`
2. User enters email and password
3. Form validates both fields
4. On submit, `authService.login()` is called
5. API response determines success or failure
6. Success: Redirect to `/dashboard`
7. Failure: Display error message

### Extending the Authentication

To add more features:

**Protected Routes Middleware:**
```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token');
  
  if (!token && request.nextUrl.pathname === '/dashboard') {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
```

**Session Management:**
```typescript
// services/authService.ts - Add session hook
export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService.getCurrentUser().then(user => {
      setUser(user);
      setLoading(false);
    });
  }, []);

  return { user, loading };
}
```

## Styling

The project uses **Tailwind CSS** with a clean, professional design:

- Blue primary color (#3B82F6)
- Red for destructive actions
- Gray neutral palette
- Rounded corners with shadows
- Responsive breakpoints (sm, lg)
- Focus states and transitions
- Disabled states for better UX

### Key Classes Used
- `rounded-lg`: Medium border radius
- `shadow-sm`: Subtle shadows
- `px-4 py-2`: Padding
- `focus:ring-*`: Focus indicators
- `disabled:*`: Disabled states
- `transition-colors`: Smooth transitions

## API Error Handling

The system handles errors gracefully:

1. **Validation Errors**: Client-side validation messages
2. **Network Errors**: Caught and displayed to user
3. **API Errors**: 4xx and 5xx responses display the error message
4. **Unknown Errors**: Generic fallback message

Example error flow:
```typescript
try {
  await authService.login(credentials);
} catch (error) {
  setError(error.message); // Displays to user
}
```

## Testing the Login Feature

### With Mock Backend

Create a simple Node.js mock server:

```javascript
// mock-server.js
const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/auth/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { email, password } = JSON.parse(body);
      
      if (email && password.length > 0) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: true,
          user: { id: '1', email, name: 'Test User' }
        }));
      } else {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          message: 'Invalid credentials'
        }));
      }
    });
  }
});

server.listen(8000, () => console.log('Mock server on port 8000'));
```

Run with: `node mock-server.js`

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Optimizations

- Client-side form validation reduces API calls
- Minimal re-renders with React state management
- Responsive images (if added)
- CSS-in-JS with Tailwind (no extra CSS files)
- Next.js code splitting and lazy loading

## Security Considerations

1. **HTTPS Required**: Always use HTTPS in production
2. **CSRF Protection**: Implement CSRF tokens if needed
3. **Password Security**: Hash passwords server-side
4. **Session Management**: Use secure, httpOnly cookies
5. **Input Validation**: Server-side validation is essential
6. **Error Messages**: Don't leak sensitive information
7. **Rate Limiting**: Implement on backend

## Future Enhancements

- [ ] Password reset flow
- [ ] Two-factor authentication (2FA)
- [ ] Social login (Google, GitHub, etc.)
- [ ] Email verification
- [ ] Remember me functionality
- [ ] Session timeout
- [ ] Account lockout after failed attempts
- [ ] Audit logging

## Support

For issues or questions, please refer to:
- [Next.js 14 Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
