import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { sellerOnboardingSchema, type SellerOnboardingFormData } from '../../schemas'
import { useToast } from '../../hooks/useToast'
import { BUSINESS_CATEGORY_CONFIG } from '../../constants/categoryConfig'
import type { BusinessCategory } from '../../types'
import { Check, AlertCircle } from 'lucide-react'

export function SellerOnboardingPage() {
  const navigate = useNavigate()
  const { addToast } = useToast()
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<SellerOnboardingFormData>({
    resolver: zodResolver(sellerOnboardingSchema),
    mode: 'onChange',
    defaultValues: {
      businessCategory: 'Electronics',
      deliveryAvailable: true,
      operatingHours: '08:00 AM - 09:00 PM',
      documentType: 'trade_license',
    },
  })

  const values = watch()
  const steps = [
    {
      number: 1,
      title: 'Business Details',
      fields: ['businessName', 'businessCategory', 'description'],
    },
    {
      number: 2,
      title: 'Location & Contact',
      fields: ['physicalAddress', 'operatingHours', 'businessPhone', 'businessEmail'],
    },
    {
      number: 3,
      title: 'Payout & Bank Account',
      fields: ['bankAccountName', 'bankAccountNumber', 'bankNameOrSwift'],
    },
    {
      number: 4,
      title: 'Verification Documents',
      fields: ['tinNumber', 'documentType'],
    },
  ]

  const isStepValid = (step: number) => {
    const stepFields = steps[step - 1]?.fields || []
    return stepFields.every((field) => {
      const key = field as keyof SellerOnboardingFormData
      return Boolean(values[key])
    })
  }

  const onSubmit = async () => {
    setIsSubmitting(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 400))
      addToast('Business registration submitted for verification!', undefined, 'success')
      navigate('/seller/dashboard')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Business Onboarding & Verification</h1>
        <p className="text-muted-foreground text-sm">
          Register your shop, restaurant, supermarket, or pharmacy on ALL-IN-ONE MARKETPLACE
        </p>
      </div>

      <div className="flex gap-2 mb-8">
        {steps.map((step) => (
          <div key={step.number} className="flex-1">
            <button
              type="button"
              onClick={() => setCurrentStep(step.number)}
              className={`w-full py-2 px-3 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                currentStep === step.number
                  ? 'bg-primary text-primary-foreground'
                  : isStepValid(step.number)
                    ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                {isStepValid(step.number) && <Check className="w-4 h-4" />}
                <span>
                  {step.number}. {step.title.split(' ')[0]}
                </span>
              </div>
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="p-6 sm:p-8 mb-6">
          <h2 className="text-xl font-bold mb-6">{steps[currentStep - 1]?.title}</h2>

          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="businessName">Business Name</Label>
                <Input id="businessName" placeholder="e.g., Abyssinia Electronics" {...register('businessName')} />
                {errors.businessName && (
                  <p className="text-xs text-destructive mt-1">{errors.businessName.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="businessCategory">Business Type</Label>
                <select
                  id="businessCategory"
                  {...register('businessCategory')}
                  className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                >
                  {(Object.keys(BUSINESS_CATEGORY_CONFIG) as BusinessCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {BUSINESS_CATEGORY_CONFIG[cat].emoji} {BUSINESS_CATEGORY_CONFIG[cat].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="description">Business Description</Label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="Describe your products or services..."
                  {...register('description')}
                  className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                />
                {errors.description && (
                  <p className="text-xs text-destructive mt-1">{errors.description.message}</p>
                )}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="physicalAddress">Physical Store Address</Label>
                <Input
                  id="physicalAddress"
                  placeholder="Bole Sub-City, Addis Ababa"
                  {...register('physicalAddress')}
                />
                {errors.physicalAddress && (
                  <p className="text-xs text-destructive mt-1">{errors.physicalAddress.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="operatingHours">Operating Hours</Label>
                <Input
                  id="operatingHours"
                  placeholder="08:00 AM - 09:00 PM"
                  {...register('operatingHours')}
                />
              </div>
              <div>
                <Label htmlFor="businessPhone">Business Phone</Label>
                <Input
                  id="businessPhone"
                  placeholder="+251-911-000000"
                  {...register('businessPhone')}
                />
                {errors.businessPhone && (
                  <p className="text-xs text-destructive mt-1">{errors.businessPhone.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="businessEmail">Business Email</Label>
                <Input
                  id="businessEmail"
                  type="email"
                  placeholder="shop@example.com"
                  {...register('businessEmail')}
                />
                {errors.businessEmail && (
                  <p className="text-xs text-destructive mt-1">{errors.businessEmail.message}</p>
                )}
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" {...register('deliveryAvailable')} />
                <span>Enable platform delivery for this business</span>
              </label>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg text-xs flex gap-2">
                <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Supports CBE, Dashen, Awash, Telebirr Merchant, and international SWIFT accounts.</span>
              </div>
              <div>
                <Label htmlFor="bankAccountName">Account Holder Name</Label>
                <Input id="bankAccountName" {...register('bankAccountName')} />
                {errors.bankAccountName && (
                  <p className="text-xs text-destructive mt-1">{errors.bankAccountName.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="bankAccountNumber">Bank Account / Telebirr Merchant ID</Label>
                <Input id="bankAccountNumber" {...register('bankAccountNumber')} />
                {errors.bankAccountNumber && (
                  <p className="text-xs text-destructive mt-1">{errors.bankAccountNumber.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="bankNameOrSwift">Bank Name / SWIFT Code</Label>
                <Input
                  id="bankNameOrSwift"
                  placeholder="Commercial Bank of Ethiopia (CBETETAA)"
                  {...register('bankNameOrSwift')}
                />
                {errors.bankNameOrSwift && (
                  <p className="text-xs text-destructive mt-1">{errors.bankNameOrSwift.message}</p>
                )}
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="tinNumber">TIN / Trade Registration Number</Label>
                <Input id="tinNumber" placeholder="TIN-004829103" {...register('tinNumber')} />
                {errors.tinNumber && (
                  <p className="text-xs text-destructive mt-1">{errors.tinNumber.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="documentType">Required Regulatory Document</Label>
                <select
                  id="documentType"
                  {...register('documentType')}
                  className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                >
                  <option value="trade_license">Trade License</option>
                  <option value="tin_certificate">TIN Certificate</option>
                  <option value="pharmacy_license">Pharmacy Regulatory License (EFDA)</option>
                  <option value="national_id">Owner National ID / Kebele ID</option>
                </select>
              </div>
            </div>
          )}
        </Card>

        <div className="flex justify-between">
          <Button
            type="button"
            variant="outline"
            disabled={currentStep === 1}
            onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
          >
            Previous
          </Button>
          {currentStep < 4 ? (
            <Button type="button" onClick={() => setCurrentStep((s) => Math.min(4, s + 1))}>
              Next Step
            </Button>
          ) : (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit for Verification'}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
