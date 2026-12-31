import { Lock, LogIn, User } from "lucide-react";
import { InputField } from "../InputField";
import { AuthenticationForm } from "./AuthenticationForm";

export function LoginForm() {
  return (
    <AuthenticationForm title="Log in" icon={LogIn}>
      <InputField
        label="Username"
        icon={User}
        type="text"
        name="username"
        autoComplete="username"
        required
      />
      <InputField
        label="Password"
        icon={Lock}
        type="password"
        name="password"
        autoComplete="current-password"
        required
      />
    </AuthenticationForm>
  );
}
