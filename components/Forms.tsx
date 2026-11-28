'use client';
import { Alert, Button, Checkbox, Form, Input, Select, message } from 'antd';
import Link from 'next/link';
import { useState } from 'react';
import { LockKeyhole, Mail, UserRound } from 'lucide-react';

const submit = (_:unknown) => message.success('Demo form submitted. Connect your production backend to enable real submissions.');

export function LoginForm(){return <Form layout="vertical" onFinish={submit} requiredMark={false} className="mt-8">
  <Form.Item name="email" label={<span className="font-bold">Email</span>} rules={[{required:true,message:'Enter your email'},{type:'email'}]}><Input prefix={<Mail size={15} className="text-[#9b93a7]"/>} placeholder="you@example.com"/></Form.Item>
  <Form.Item name="password" label={<span className="font-bold">Password</span>} rules={[{required:true,message:'Enter your password'}]}><Input.Password prefix={<LockKeyhole size={15} className="text-[#9b93a7]"/>} placeholder="••••••••"/></Form.Item>
  <div className="mb-5 flex items-center justify-between text-sm"><Checkbox>Remember me</Checkbox><a href="#" className="font-bold text-[#6d28d9]">Forgot password?</a></div>
  <Button htmlType="submit" type="primary" block size="large">Sign In</Button>
  <div className="my-5 flex items-center gap-3 text-xs text-[#9a92a5]"><span className="h-px flex-1 bg-[#e8e3ef]"/>or<span className="h-px flex-1 bg-[#e8e3ef]"/></div>
  <Button block size="large">Continue with Google</Button>
  <p className="mt-6 text-center text-sm text-[#71697e]">Don&apos;t have an account? <Link href="https://panel.autodropshipprime.com/user/register" className="font-extrabold text-[#6d28d9]">Create Account</Link></p>
</Form>}

export function SignupForm(){return <Form layout="vertical" onFinish={submit} requiredMark={false} className="mt-8">
  <Form.Item name="name" label={<span className="font-bold">Full Name</span>} rules={[{required:true,message:'Enter your name'}]}><Input prefix={<UserRound size={15} className="text-[#9b93a7]"/>} placeholder="Alex Morgan"/></Form.Item>
  <Form.Item name="email" label={<span className="font-bold">Email</span>} rules={[{required:true,message:'Enter your email'},{type:'email'}]}><Input prefix={<Mail size={15} className="text-[#9b93a7]"/>} placeholder="you@example.com"/></Form.Item>
  <div className="grid gap-3 sm:grid-cols-2"><Form.Item name="password" label={<span className="font-bold">Password</span>} rules={[{required:true},{min:8,message:'Use at least 8 characters'}]}><Input.Password/></Form.Item><Form.Item name="confirm" dependencies={['password']} label={<span className="font-bold">Confirm Password</span>} rules={[{required:true},({getFieldValue})=>({validator(_,v){return !v||v===getFieldValue('password')?Promise.resolve():Promise.reject(new Error('Passwords do not match'));}})]}><Input.Password/></Form.Item></div>
  <Form.Item name="terms" valuePropName="checked" rules={[{validator:(_,v)=>v?Promise.resolve():Promise.reject(new Error('Please accept the terms'))}]}><Checkbox>I agree to the Terms & Privacy Policy</Checkbox></Form.Item>
  <Button htmlType="submit" type="primary" block size="large">Create Account</Button>
  <div className="my-5 flex items-center gap-3 text-xs text-[#9a92a5]"><span className="h-px flex-1 bg-[#e8e3ef]"/>or<span className="h-px flex-1 bg-[#e8e3ef]"/></div><Button block size="large">Continue with Google</Button>
  <p className="mt-6 text-center text-sm text-[#71697e]">Already have an account? <Link href="https://app.autodropshipprime.com/user/login" className="font-extrabold text-[#6d28d9]">Sign In</Link></p>
</Form>}

const CONTACT_API = 'https://panel.autodropshipprime.com/api/submit-form';
const CONTACT_FIELDS = ['name', 'email', 'company', 'store_url', 'orders', 'message'] as const;

type ContactValues = Partial<Record<(typeof CONTACT_FIELDS)[number], string>>;

export function ContactForm(){
  const [form] = Form.useForm<ContactValues>();
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const sendContact = async (values: ContactValues) => {
    setSending(true);
    setResult(null);
    // Send every field the API expects; blank optional ones go as empty strings.
    const payload = Object.fromEntries(CONTACT_FIELDS.map((key) => [key, values[key]?.trim() ?? '']));
    try {
      const res = await fetch(CONTACT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || data?.success === false) {
        // Show validation errors (e.g. HTTP 422) under the matching inputs.
        const errors: Record<string, string[] | string> = data?.errors ?? {};
        const fieldErrors = CONTACT_FIELDS.filter((key) => errors[key]).map((key) => ({ name: key, errors: ([] as string[]).concat(errors[key]) }));
        if (fieldErrors.length) form.setFields(fieldErrors);
        setResult({ type: 'error', text: data?.message || 'We couldn’t send your message. Please try again.' });
        return;
      }

      form.resetFields();
      setResult({ type: 'success', text: data?.message || 'Thanks! Your message has been sent.' });
    } catch {
      setResult({ type: 'error', text: 'We couldn’t reach the server. Check your connection and try again.' });
    } finally {
      setSending(false);
    }
  };

  return <Form form={form} layout="vertical" onFinish={sendContact} requiredMark={false}>
    <div className="grid gap-x-4 sm:grid-cols-2"><Form.Item name="name" label={<span className="font-bold">Name</span>} rules={[{required:true,whitespace:true,message:'Enter your name'}]}><Input autoComplete="name"/></Form.Item><Form.Item name="email" label={<span className="font-bold">Email</span>} rules={[{required:true,message:'Enter your email'},{type:'email',message:'Enter a valid email'}]}><Input autoComplete="email"/></Form.Item></div>
    <div className="grid gap-x-4 sm:grid-cols-2"><Form.Item name="company" label={<span className="font-bold">Company</span>}><Input autoComplete="organization"/></Form.Item><Form.Item name="store_url" label={<span className="font-bold">Store URL (optional)</span>}><Input placeholder="https://"/></Form.Item></div>
    <Form.Item name="orders" label={<span className="font-bold">Monthly orders (optional)</span>}><Select allowClear options={['0–100','101–500','501–2,000','2,000+'].map(x=>({value:x,label:x}))} placeholder="Select range"/></Form.Item>
    <Form.Item name="message" label={<span className="font-bold">Message</span>} rules={[{required:true,whitespace:true,message:'Enter your message'}]}><Input.TextArea rows={5} placeholder="Tell us what you want to automate or monitor."/></Form.Item>
    {result && <Alert className="!mb-4" type={result.type} message={result.text} showIcon/>}
    <Button htmlType="submit" type="primary" size="large" loading={sending} disabled={sending}>{sending ? 'Sending…' : 'Send Message'}</Button>
  </Form>
}
