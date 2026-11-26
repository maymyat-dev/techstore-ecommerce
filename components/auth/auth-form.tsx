import type { ReactNode } from "react";
import Image from "next/image";
import { MonitorSmartphone } from "lucide-react";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

import ProviderLogin from "./provider-login";
import AuthFooter from "./auth-footer";

type AuthFormProps = {
  children: ReactNode;
  formTitle: string;
  formText?: string;
  showProvider?: boolean;
  footerLabel: string;
  footerHref: string;
};

const AuthForm = ({
  children,
  formTitle,
  formText,
  showProvider = false,
  footerLabel,
  footerHref,
}: AuthFormProps) => {
  return (
    <div className="grid w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:grid-cols-2">
      <div className="relative hidden min-h-100 md:block">
        <Image
          src="/images/welcome.jpg"
          alt=""
          fill
          sizes="(min-width: 768px) 50vw, 0px"
          className="object-cover"
        />
      </div>

      <div className="flex min-w-0 items-center justify-center p-5 sm:p-8">
        <Card className="w-full max-w-md gap-6 border-none bg-transparent p-0 shadow-none">
          <CardHeader className="space-y-2 px-0 text-center">
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <MonitorSmartphone
                size={24}
                aria-hidden="true"
              />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {formTitle}
            </h1>

            {formText && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {formText}
              </p>
            )}
          </CardHeader>

          <CardContent className="space-y-4 px-0">
            {children}
          </CardContent>

          {showProvider && (
            <CardContent className="space-y-4 px-0">
              <div className="flex items-center gap-3">
                <div
                  className="h-px flex-1 bg-border"
                  aria-hidden="true"
                />

                <span className="text-xs font-medium text-muted-foreground">
                  Or continue with
                </span>

                <div
                  className="h-px flex-1 bg-border"
                  aria-hidden="true"
                />
              </div>

              <ProviderLogin />
            </CardContent>
          )}

          <CardFooter className="justify-center px-0">
            <AuthFooter
              footerLabel={footerLabel}
              footerHref={footerHref}
            />
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default AuthForm;