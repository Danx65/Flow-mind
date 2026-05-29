'use client';

import { FlowProvider } from '@/context/FlowContext';
import { AuthCover } from '@/components/AuthCover';

export default function LoginPage() {
  return (
    <FlowProvider>
      <AuthCover />
    </FlowProvider>
  );
}
