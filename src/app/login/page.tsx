import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SignInForm } from "./sign-in-form"

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-page p-6">
      <div className="w-full max-w-sm space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-xl">
              Sign in to PrivateCloud Console
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SignInForm />
          </CardContent>
        </Card>
        <p className="text-center text-xs text-muted-foreground">
          No account? Ask an admin for an invite.
        </p>
      </div>
    </main>
  )
}
