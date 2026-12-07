import { Toaster as Sonner, type ToasterProps } from 'sonner'

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      className="toaster group"
      position="top-center"
      offset={{ top: 16 }}
      mobileOffset={{ top: 12, left: 12, right: 12 }}
      toastOptions={{
        classNames: {
          toast:
            'group toast !rounded-2xl !border !border-espresso/10 !bg-card !text-foreground !shadow-lift !font-sans !gap-3',
          title: '!font-semibold !text-[0.92rem]',
          description: '!text-muted-foreground !text-[0.82rem]',
          actionButton: '!rounded-full !bg-espresso !text-cream !font-semibold',
          cancelButton: '!rounded-full',
          icon: '!text-caramel-ink',
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
