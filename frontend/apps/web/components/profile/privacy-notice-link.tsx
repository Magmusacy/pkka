import { AGH_PRIVACY_NOTICE_URL } from "@pkka/domain";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { ACCOUNT_ROW_CLASS } from "@/components/profile/manage-account";
import { Button } from "@/components/ui/button";

export function PrivacyNoticeLink() {
  return (
    <Button asChild variant="ghost" className={ACCOUNT_ROW_CLASS}>
      <a href={AGH_PRIVACY_NOTICE_URL} target="_blank" rel="noopener noreferrer">
        <ShieldCheck data-icon="inline-start" className="text-muted-foreground" />
        <span className="flex-1">Ochrona danych osobowych</span>
        <ExternalLink data-icon="inline-end" className="text-muted-foreground" />
      </a>
    </Button>
  );
}
