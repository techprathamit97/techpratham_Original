import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronDownIcon } from '@radix-ui/react-icons';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import PhoneInput from '../PhoneInput/PhoneInput';
import { getLeadSource } from '@/lib/leadSourceDetection';
import { redirectToThankYou, FORM_TYPES } from '@/lib/thankYouRedirect';

const ReachForm = () => {
    const [isOpen, setIsOpen] = useState(true);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isPhoneValid, setIsPhoneValid] = useState(false);
    const { register, handleSubmit, reset, setValue } = useForm();
    const [submitting, setSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    // This is a client-only floating widget (no SEO value). It mixes a
    // controlled input (PhoneInput) with react-hook-form uncontrolled inputs,
    // which produced a hydration mismatch when SSR'd and hydrated eagerly at the
    // top of the homepage. Rendering only after mount makes the server output and
    // the client's first render identical (both render nothing), which removes
    // the mismatch entirely — the widget then appears instantly after hydration.
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    const onSubmit = async (data: any) => {
        // Prevent submission if phone is invalid
        if (!isPhoneValid) {
            return;
        }

        try {
            setSubmitting(true);

            // Determine source based on URL parameters
            const source = getLeadSource();

            const response = await fetch('/api/leads', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...data,
                    phone: phoneNumber, // Use the formatted phone number from PhoneInput
                    formType: "Reach out to us",
                    source: source, // Set source based on visitor origin
                }),
            });

            if (response.ok) {
                setSubmitSuccess(true);
                reset();
                setPhoneNumber('');
                setIsPhoneValid(false);

                // Redirect to Thank You page with conversion tracking
                setTimeout(() => {
                    redirectToThankYou({
                        formType: FORM_TYPES.REACH_OUT,
                        course: data.course || '',
                        source: source,
                        additionalData: {
                            lead_value: 1,
                            form_location: 'sidebar'
                        }
                    });
                }, 1000);
                
            } else {
                console.error('Failed to submit form');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
        } finally {
            setSubmitting(false);
        }
    };

    // Render nothing until mounted so SSR and the first client render match.
    if (!mounted) return null;

    return (
        <div className="md:w-64 w-72 fixed right-0 bottom-0 z-[100] md:flex hidden flex-col">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-controls="reach-form"
                aria-label="Toggle reach out form"
                className="bg-[#1a1a52] text-white w-full p-2 rounded-t-md flex flex-row items-center justify-between cursor-pointer"
            >
                <span>Reach Out to Us</span>
                <ChevronDownIcon
                    className={`w-6 h-6 transition-transform duration-500 ease-in-out ${isOpen ? '' : 'rotate-180'
                        }`}
                />
            </button>


            <div
                id="reach-form"
                role="region"
                aria-label="Reach out form"
                className={`bg-white text-black flex flex-col items-center justify-center gap-2 capitalize transition-all duration-500 ease-in-out shadow ${isOpen
                    ? 'max-h-[600px] opacity-100 py-2 px-4 translate-y-0'
                    : 'max-h-0 opacity-0 py-0 px-4 -translate-y-4'
                    }`}
                style={{ overflow: isOpen ? 'visible' : 'hidden' }}
            >
                <form
                    className='w-full flex flex-col gap-1 rounded-lg mb-1 bg-white h-full reach-form'
                    onSubmit={handleSubmit(onSubmit)}
                >
                    <Input
                        {...register('fullName')}
                        type='text'
                        id='fullName'
                        name='fullName'
                        className='w-full p-1 indent-2 outline-none'
                        placeholder='Enter your full name'
                        required
                    />

                    {/* Phone Number with custom PhoneInput */}
                    <PhoneInput
                        value={phoneNumber}
                        onChange={(phone) => {
                            setPhoneNumber(phone);
                            setValue('phone', phone);
                        }}
                        onValidationChange={setIsPhoneValid}
                        placeholder="Enter phone number"
                        required
                        size="sm"
                    />

                    <Input
                        {...register('course')}
                        type='text'
                        id='course'
                        name='course'
                        className='w-full p-1 indent-2 outline-none'
                        placeholder='Enter your course'
                        required
                    />

                    <Button
                        type='submit'
                        variant={'manual'}
                        className='h-8 text-base flex items-center justify-center'
                        disabled={submitting || !isPhoneValid}
                    >
                        {submitting ? 'Submitting...' : 'Submit'}
                    </Button>

                    {submitSuccess && (
                        <p className="text-green-600 text-sm">
                            Form submitted successfully! We'll reach you soon!
                        </p>
                    )}
                </form>
            </div>
        </div>
    );
};

export default ReachForm;
