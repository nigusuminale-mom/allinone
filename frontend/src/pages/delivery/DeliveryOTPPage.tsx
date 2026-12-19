import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { deliveryOTPSchema, type DeliveryOTPFormData } from '../../schemas'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useToast } from '../../hooks/useToast'
import { Check, AlertCircle, KeyRound } from 'lucide-react'

export function DeliveryOTPPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { deliveryAssignments, verifyDeliveryOTP } = useMarketplace()
  const { addToast } = useToast()

  const activeDeliveries = deliveryAssignments.filter((d) => d.status !== 'delivered')
  const [selectedId, setSelectedId] = useState(
    searchParams.get('assignment') || activeDeliveries[0]?.id || ''
  )
  const [isSuccess, setIsSuccess] = useState(false)
  const [otpError, setOtpError] = useState('')

  const selectedAssignment = deliveryAssignments.find((d) => d.id === selectedId)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DeliveryOTPFormData>({
    resolver: zodResolver(deliveryOTPSchema),
  })

  const onSubmit = (data: DeliveryOTPFormData) => {
    setOtpError('')
    if (!selectedAssignment) {
      setOtpError('Please select a delivery assignment')
      return
    }
    const valid = verifyDeliveryOTP(selectedAssignment.id, data.otp)
    if (!valid) {
      setOtpError('Invalid 6-digit OTP. Please check with the customer and try again.')
      return
    }
    setIsSuccess(true)
    addToast('Delivery confirmed with OTP!', undefined, 'success')
    setTimeout(() => navigate('/delivery/dashboard'), 1800)
  }

  return (
    <div className="max-w-md mx-auto py-8">
      <Card className="p-8">
        <div className="text-center mb-6">
          <KeyRound className="w-10 h-10 text-primary mx-auto mb-3" />
          <h1 className="text-2xl font-bold mb-1">Confirm Delivery with OTP</h1>
          <p className="text-muted-foreground text-sm">
            Enter the 6-digit OTP provided by the customer to complete delivery
          </p>
        </div>

        {isSuccess ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-14 h-14 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-7 h-7 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-lg font-bold">Delivery Confirmed!</h2>
            <p className="text-muted-foreground text-sm">
              Order marked DELIVERED and audit log recorded. Redirecting...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="del-select">Select Delivery Assignment</Label>
              <select
                id="del-select"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                {activeDeliveries.length === 0 ? (
                  <option value="">No pending OTP deliveries</option>
                ) : (
                  activeDeliveries.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.id} · {d.customerName} (Demo OTP: {d.otp})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <Label htmlFor="otp">Customer 6-Digit OTP</Label>
              <Input
                id="otp"
                placeholder="000000"
                maxLength={6}
                className="text-center text-2xl tracking-widest font-mono mt-1"
                {...register('otp')}
              />
              {errors.otp && <p className="text-xs text-destructive mt-1">{errors.otp.message}</p>}
            </div>

            {otpError && (
              <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{otpError}</span>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={!selectedAssignment}>
              Verify OTP & Complete Delivery
            </Button>
          </form>
        )}
      </Card>
    </div>
  )
}
