import { Input } from '../../components/input';
import { Label } from '../../components/label';

export function Required() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="company-name" required>
          Company name
        </Label>
        <Input id="company-name" required placeholder="Northwind Labs SL" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="vat-number" optional>
          VAT number
        </Label>
        <Input id="vat-number" aria-describedby="vat-number-hint" placeholder="ESB12345678" />
        <p id="vat-number-hint" className="text-muted-foreground text-sm">
          Printed on every invoice we send you.
        </p>
      </div>
    </div>
  );
}
