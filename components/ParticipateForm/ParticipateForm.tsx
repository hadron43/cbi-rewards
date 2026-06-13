'use client';

import { TextInput, LoadingOverlay } from '@mantine/core';
import { IconHash, IconMail, IconPhone, IconUser } from '@tabler/icons-react';
import { useState } from 'react';
import classes from './ParticipateForm.module.css';

interface ParticipateFormProps {
  onSubmit: (data: { code: string; name: string; mobile: string; email: string }) => Promise<void>;
  disabled?: boolean;
}

export function ParticipateForm({ onSubmit, disabled }: ParticipateFormProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errors: Record<string, string> = {};

    if (!code.trim()) errors.code = 'Code is required';
    if (!name.trim()) errors.name = 'Name is required';
    if (!mobile.trim()) {
      errors.mobile = 'Phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      errors.mobile = 'Enter a valid 10-digit phone number';
    }
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit({
        code: code.trim(),
        name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
      });
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const inputStyles = {
    input: {
      background: 'rgba(255, 255, 255, 0.04)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      color: '#fff',
      borderRadius: '12px',
      height: '44px',
      fontSize: '0.9rem',
    },
    label: {
      color: 'rgba(255, 255, 255, 0.6)',
      fontSize: '0.82rem',
      fontWeight: 500,
      marginBottom: '4px',
    },
  };

  return (
    <div className={classes.formContainer}>
      <LoadingOverlay visible={loading} overlayProps={{ blur: 2 }} />

      <h3 className={classes.formTitle}>Try Your Luck 🎰</h3>
      <p className={classes.formSubtitle}>Enter your code and details to spin the wheel</p>

      <form onSubmit={handleSubmit}>
        <TextInput
          label="Reward Code"
          placeholder="Enter your code"
          value={code}
          onChange={(e) => setCode(e.currentTarget.value)}
          error={fieldErrors.code}
          leftSection={<IconHash size={16} />}
          styles={inputStyles}
          mb="sm"
          disabled={disabled}
        />

        <TextInput
          label="Full Name"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          error={fieldErrors.name}
          leftSection={<IconUser size={16} />}
          styles={inputStyles}
          mb="sm"
          disabled={disabled}
        />

        <TextInput
          label="Phone Number"
          placeholder="10-digit mobile number"
          value={mobile}
          onChange={(e) => setMobile(e.currentTarget.value)}
          error={fieldErrors.mobile}
          leftSection={<IconPhone size={16} />}
          styles={inputStyles}
          mb="sm"
          disabled={disabled}
        />

        <TextInput
          label="Email Address"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
          error={fieldErrors.email}
          leftSection={<IconMail size={16} />}
          styles={inputStyles}
          mb="md"
          disabled={disabled}
        />

        <button
          type="submit"
          className={classes.submitButton}
          disabled={loading || disabled}
        >
          {loading ? 'Spinning…' : '🎯 Spin the Wheel'}
        </button>
      </form>

      {error && <div className={classes.errorMessage}>{error}</div>}
    </div>
  );
}
