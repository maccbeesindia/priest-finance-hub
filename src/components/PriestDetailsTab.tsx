import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "./ui/badge";
import { useTranslation } from "@/i18n/languageContext";

type PriestProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  active: boolean;
  photo: string | null;
  date_of_birth: string | null;
  province: string | null;
  diocese: string | null;
  visa_number: string | null;
  visa_category: string | null;
  visa_expiry_date: string | null;
  passport_number: string | null;
  has_car: boolean | null;
  car_plate: string | null;
};

type PriestDetailsTabProps = {
  priest: PriestProfile;
  provinceName: string | null;
  dioceseName: string | null;
  onEdit: () => void;
};

export default function PriestDetailsTab({
  priest,
  provinceName,
  dioceseName,
  onEdit,
}: PriestDetailsTabProps) {
  const { t } = useTranslation();
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center gap-4 relative">
        <Avatar className="h-20 w-20 relative">
          <AvatarImage
            src={priest?.photo ?? "/priest.svg"}
            alt={priest?.full_name ?? ""}
          />
          <AvatarFallback>{priest?.full_name?.charAt(0)}</AvatarFallback>
        </Avatar>

        <Badge
          className={`w-fit mt-1 absolute top-2 left-16 text-[10px] ${priest?.active ? "bg-green-600 text-white" : "bg-yellow-500 text-white"}`}
        >
          {priest?.active ? t("common.active") : t("common.inactive")}
        </Badge>

        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{priest?.full_name}</h2>
          <div className="flex">
            <div
              className="px-2 py-1 w-auto  text-indigo-600 gap-1 rounded-sm flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
              onClick={onEdit}
            >
              <span className="text-indigo-600 text-sm">
                {t("common.edit")} {t("common.details")}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-2">
        {/* Email */}
        <div className="flex flex-col md:flex-row gap-2 col-span-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.email")}
          </Label>
          <span className="text-base font-medium truncate">
            {priest?.email ?? t("adminPriestDetail.notAvailable")}
          </span>
        </div>

        {/* Current Address */}
        <div className="flex flex-col md:flex-row gap-2 col-span-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.currentAddress")}
          </Label>
          <span className="text-base font-medium truncate">
            {priest?.address ?? t("adminPriestDetail.notAvailable")}
          </span>
        </div>

        {/* Date of Birth */}
        <div className="flex flex-col md:flex-row gap-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.dateOfBirth")}
          </Label>
          <span className="text-base font-medium">
            {priest?.date_of_birth
              ? new Date(priest.date_of_birth).toLocaleDateString(undefined, {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : t("adminPriestDetail.notAvailable")}
          </span>
        </div>

        {/* Phone Number */}
        <div className="flex flex-col md:flex-row gap-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.phoneNumber")}
          </Label>
          <span className="text-base font-medium truncate">
            {priest?.phone ?? t("adminPriestDetail.notAvailable")}
          </span>
        </div>

        {/* Province */}
        <div className="flex flex-col md:flex-row gap-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.province")}
          </Label>
          <span className="text-base font-medium truncate">
            {provinceName ||
              priest?.province ||
              t("adminPriestDetail.notAvailable")}
          </span>
        </div>

        {/* Diocese */}
        <div className="flex flex-col md:flex-row gap-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.diocese")}
          </Label>
          <span className="text-base font-medium truncate">
            {dioceseName ||
              priest?.diocese ||
              t("adminPriestDetail.notAvailable")}
          </span>
        </div>

        {/* Car Information */}
        <div className="flex flex-col md:flex-row gap-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.hasCar")}
          </Label>
          <span className="text-base font-medium">
            {priest?.has_car
              ? t("common.yes")
              : t("common.no")}
          </span>
        </div>

        {priest?.has_car && (
          <div className="flex flex-col md:flex-row gap-2">
            <Label className="text-sm text-muted-foreground w-32">
              {t("common.carPlate")}
            </Label>
            <span className="text-base font-medium truncate">
              {priest.car_plate ?? t("adminPriestDetail.notAvailable")}
            </span>
          </div>
        )}

        {/* Passport Number */}
        <div className="flex flex-col md:flex-row gap-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.passportNumber")}
          </Label>
          <span className="text-base font-medium truncate">
            {priest?.passport_number ?? t("adminPriestDetail.notAvailable")}
          </span>
        </div>

        {/* Visa Number */}
        <div className="flex flex-col md:flex-row gap-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.visaNumber")}
          </Label>
          <span className="text-base font-medium truncate">
            {priest?.visa_number ?? t("adminPriestDetail.notAvailable")}
          </span>
        </div>

        {/* Visa Category */}
        <div className="flex flex-col md:flex-row gap-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.visaCategory")}
          </Label>
          <span className="text-base font-medium truncate">
            {priest?.visa_category ?? t("adminPriestDetail.notAvailable")}
          </span>
        </div>

        {/* Visa Expiry Date */}
        <div className="flex flex-col md:flex-row gap-2">
          <Label className="text-sm text-muted-foreground w-32">
            {t("common.visaExpiryDate")}
          </Label>
          <span className="text-base font-medium">
            {priest?.visa_expiry_date
              ? new Date(priest.visa_expiry_date).toLocaleDateString(
                  undefined,
                  {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  },
                )
              : t("adminPriestDetail.notAvailable")}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
