import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 text-4xl">⚔️</div>
          <CardTitle className="text-2xl">Begin Your Adventure</CardTitle>
          <CardDescription>
            Create an account to start collecting powerful items
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm />
        </CardContent>
      </Card>
    </div>
  );
}
