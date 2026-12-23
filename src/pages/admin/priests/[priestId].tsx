import PriestDetailsTab from "@/components/PriestDetailsTab";
import PriestLoansTab from "@/components/PriestLoansTab";
import PriestSalaryTab from "@/components/PriestSalaryTab";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/i18n/languageContext";
import { showToast } from "@/utils/toaster";
import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useUser } from "../../../hooks/useUser";
import { supabase } from "../../../lib/supabaseClient";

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

type ProvinceOption = {
  id: string;
  province_name: string;
};

type DioceseOption = {
  id: string;
  diocese_name: string;
};

export default function AdminPriestDetail() {
  const router = useRouter();
  const { priestId } = router.query;
  const { user, loading } = useUser();
  const [priest, setPriest] = useState<PriestProfile | null>(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    full_name: "",
    date_of_birth: "",
    photo: "",
    address: "",
    phone: "",
    province: "",
    diocese: "",
    visa_number: "",
    visa_category: "",
    visa_expiry_date: "",
    passport_number: "",
    has_car: false,
    car_plate: "",
  });
  const [provinces, setProvinces] = useState<ProvinceOption[]>([]);
  const [dioceses, setDioceses] = useState<DioceseOption[]>([]);
  const [provinceName, setProvinceName] = useState<string | null>(null);
  const [dioceseName, setDioceseName] = useState<string | null>(null);

  const { t } = useTranslation();

  const handleOpenEdit = async () => {
    setOpenEdit(true);
    setError(null);

    // Fetch the current priest profile.
    if (priestId && !Array.isArray(priestId)) {
      try {
        const { data: profileData } = await supabase
          .from("profiles")
          .select(
            "full_name, date_of_birth, photo, address, phone, province, diocese, visa_number, visa_category, visa_expiry_date, passport_number, has_car, car_plate",
          )
          .eq("id", priestId)
          .eq("role", "priest")
          .maybeSingle();

        // Populate form with existing data
        setFormData({
          full_name: profileData?.full_name ?? priest?.full_name ?? "",
          date_of_birth: profileData?.date_of_birth
            ? new Date(profileData.date_of_birth).toISOString().split("T")[0]
            : "",
          photo: profileData?.photo ?? "",
          address: profileData?.address ?? "",
          phone: profileData?.phone ?? "",
          province: profileData?.province ?? "",
          diocese: profileData?.diocese ?? "",
          visa_number: profileData?.visa_number ?? "",
          visa_category: profileData?.visa_category ?? "",
          visa_expiry_date: profileData?.visa_expiry_date
            ? new Date(profileData.visa_expiry_date).toISOString().split("T")[0]
            : "",
          passport_number: profileData?.passport_number ?? "",
          has_car: profileData?.has_car ?? false,
          car_plate: profileData?.car_plate ?? "",
        });
      } catch (err) {
        console.error("Error fetching priest data:", err);
        setError(t("adminPriestDetail.profileLoadFailed"));
      }
    }
  };

  const handleCloseEdit = () => {
    setOpenEdit(false);
    setError(null);
    // Reset form
    setFormData({
      full_name: "",
      date_of_birth: "",
      photo: "",
      address: "",
      phone: "",
      province: "",
      diocese: "",
      visa_number: "",
      visa_category: "",
      visa_expiry_date: "",
      passport_number: "",
      has_car: false,
      car_plate: "",
    });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!priestId || Array.isArray(priestId)) return;

    setSaving(true);
    setError(null);

    try {
      const updateData: any = {
        full_name: formData.full_name.trim() || null,
        date_of_birth: formData.date_of_birth || null,
        photo: formData.photo || null,
        address: formData.address || null,
        phone: formData.phone || null,
        province: formData.province || null,
        diocese: formData.diocese || null,
        visa_number: formData.visa_number || null,
        visa_category: formData.visa_category || null,
        visa_expiry_date: formData.visa_expiry_date || null,
        passport_number: formData.passport_number || null,
        has_car: formData.has_car,
        car_plate: formData.has_car ? formData.car_plate.trim() || null : null,
      };

      const { error: updateError } = await supabase
        .from("profiles")
        .update(updateData)
        .eq("id", priestId)
        .eq("role", "priest");

      if (updateError) throw updateError;

      const { data: priestProfile } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, active, phone, address, photo, date_of_birth, province, diocese, visa_number, visa_category, visa_expiry_date, passport_number, has_car, car_plate",
        )
        .eq("id", priestId)
        .eq("role", "priest")
        .maybeSingle();

      setPriest(priestProfile as PriestProfile | null);
      setProvinceName(getProvinceNameById(priestProfile?.province));
      setDioceseName(getDioceseNameById(priestProfile?.diocese));
      showToast(t("common.updated"), "success");
      handleCloseEdit();
    } catch (err: any) {
      console.error("Error updating profile:", err);
      setError(err.message || t("adminPriestDetail.profileUpdateFailed"));
    } finally {
      setSaving(false);
    }
  };

  const getProvinceNameById = (
    provinceId: string | null,
    list: ProvinceOption[] = provinces,
  ) => {
    if (!provinceId) return null;
    return (
      list.find((province) => province.id === provinceId)?.province_name ?? null
    );
  };

  const getDioceseNameById = (
    dioceseId: string | null | undefined,
    list: DioceseOption[] = dioceses,
  ) => {
    if (!dioceseId) return null;
    return (
      list.find((diocese) => diocese.id === dioceseId)?.diocese_name ?? null
    );
  };

  useEffect(() => {
    if (!priestId || Array.isArray(priestId)) return;
    if (loading) return;
    if (!user) {
      router.replace("/login-admin");
      return;
    }

    const load = async () => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (!profile || profile.role !== "admin") {
        router.replace("/priest/dashboard");
        return;
      }

      const { data: provinceRows } = await supabase
        .from("provinces")
        .select("id, province_name")
        .order("province_name", { ascending: true });

      setProvinces((provinceRows ?? []) as ProvinceOption[]);

      const { data: dioceseRows } = await supabase
        .from("dioceses")
        .select("id, diocese_name")
        .order("diocese_name", { ascending: true });

      setDioceses((dioceseRows ?? []) as DioceseOption[]);

      const { data: priestProfile } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, active, phone, address, photo, date_of_birth, province, diocese, visa_number, visa_category, visa_expiry_date, passport_number, has_car, car_plate",
        )
        .eq("id", priestId)
        .eq("role", "priest")
        .maybeSingle();

      setPriest(priestProfile as PriestProfile | null);
      setProvinceName(
        getProvinceNameById(priestProfile?.province, provinceRows ?? []),
      );
      setDioceseName(
        getDioceseNameById(priestProfile?.diocese, dioceseRows ?? []),
      );
    };

    load();
  }, [priestId, user, loading, router]);

  return (
    <div className="flex gap-6">
      <div className="space-y-4 flex-1">
        <div
          className="flex gap-1 items-center cursor-pointer"
          onClick={() => router.push("/admin/priests")}
        >
          <Image src="/back-arrow.svg" alt="Priest" width={10} height={10} />
          <h2 className="text-sm font-semibold text-gray-800">
            {t("adminPriestDetail.priestList")}
          </h2>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg w-[calc(100vw-2rem)] md:w-full overflow-auto p-2">
          <Tabs defaultValue="details" className="w-full">
            <TabsList>
              <TabsTrigger value="details">{t("common.details")}</TabsTrigger>
              <TabsTrigger value="salary">
                {t("adminPriestDetail.financialSummary")}
              </TabsTrigger>
              <TabsTrigger value="loan">
                {t("adminPriestDetail.loanSummary")}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="details" className="p-2 md:p-4">
              {!priest ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  {t("common.loading")}
                </p>
              ) : (
                <PriestDetailsTab
                  priest={priest}
                  provinceName={provinceName}
                  dioceseName={dioceseName}
                  onEdit={handleOpenEdit}
                />
              )}
            </TabsContent>
            <TabsContent value="salary" className="p-2 md:p-4">
              {typeof priestId === "string" && priest && (
                <PriestSalaryTab
                  priestId={priestId}
                  priestName={priest.full_name ?? ""}
                />
              )}
            </TabsContent>
            <TabsContent value="loan" className="p-2 md:p-4">
              {typeof priestId === "string" && (
                <PriestLoansTab priestId={priestId} />
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog
        open={openEdit}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleCloseEdit();
          }
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {t("adminPriestDetail.editPriestProfile")}
            </DialogTitle>
          </DialogHeader>

          {error && (
            <div className="bg-red-50 border text-sm border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center">
              {error}
              <button className="text-red-700" onClick={() => setError(null)}>
                ×
              </button>
            </div>
          )}

          <form onSubmit={handleUpdateProfile}>
            <div className="p-2 mb-4 h-[calc(100vh-15rem)] overflow-y-auto space-y-4">
              {/* Personal Information Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">
                  {t("common.personalInformation")}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("common.fullName")}
                    </span>
                    <Input
                      id="full_name"
                      type="text"
                      placeholder={t("adminPriestDetail.fullNamePlaceholder")}
                      value={formData.full_name}
                      required
                      onChange={(e) =>
                        setFormData({ ...formData, full_name: e.target.value })
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("adminPriestDetail.phoneNumberLabel")}
                    </span>
                    <Input
                      id="phone"
                      type="text"
                      placeholder={t("adminPriestDetail.enterPhoneNumber")}
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("adminPriestDetail.dateOfBirthLabel")}
                    </span>
                    <Input
                      id="date_of_birth"
                      type="date"
                      value={formData.date_of_birth}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          date_of_birth: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("adminPriestDetail.profilePhotoUrl")}
                    </span>
                    <Input
                      id="photo"
                      type="url"
                      placeholder={t("adminPriestDetail.enterPhotoUrl")}
                      value={formData.photo}
                      onChange={(e) =>
                        setFormData({ ...formData, photo: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Address Information Section */}
              <div className="space-y-3">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-black-700">
                    {t("adminPriestDetail.currentAddressLabel")}
                  </span>
                  <Textarea
                    id="address"
                    placeholder={t("adminPriestDetail.enterCurrentAddress")}
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    cols={2}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">
                  {t("common.carInformation")}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between rounded-md border px-3 py-2">
                    <span className="text-sm font-medium">
                      {t("common.hasCar")}
                    </span>
                    <Switch
                      id="has_car"
                      checked={formData.has_car}
                      onCheckedChange={(hasCar) =>
                        setFormData({
                          ...formData,
                          has_car: hasCar,
                          car_plate: hasCar ? formData.car_plate : "",
                        })
                      }
                    />
                  </div>
                  {formData.has_car && (
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-medium text-black-700">
                        {t("common.carPlate")}
                      </span>
                      <Input
                        id="car_plate"
                        type="text"
                        placeholder={t("common.enterCarPlate")}
                        value={formData.car_plate}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            car_plate: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Religious Information Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">
                  {t("common.religiousInformation")}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("adminPriestDetail.provinceLabel")}
                    </span>
                    <Select
                      value={formData.province}
                      onValueChange={(value) =>
                        setFormData({ ...formData, province: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={t("adminPriestDetail.enterProvince")}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {provinces.map((province) => (
                          <SelectItem key={province.id} value={province.id}>
                            {province.province_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("adminPriestDetail.dioceseLabel")}
                    </span>
                    {/* <Input
											id="diocese"
											type="text"
											placeholder={t("adminPriestDetail.enterDiocese")}
											value={formData.diocese}
											onChange={(e) => setFormData({ ...formData, diocese: e.target.value })}
										/> */}

                    <Select
                      value={formData.diocese}
                      onValueChange={(value) =>
                        setFormData({ ...formData, diocese: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={t("adminPriestDetail.enterDiocese")}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {dioceses.map((diocese) => (
                          <SelectItem key={diocese.id} value={diocese.id}>
                            {diocese.diocese_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Visa & Passport Information Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">
                  {t("common.visaPassportInformation")}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("adminPriestDetail.passportNumberLabel")}
                    </span>
                    <Input
                      id="passport_number"
                      type="text"
                      placeholder={t("adminPriestDetail.enterPassportNumber")}
                      value={formData.passport_number}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          passport_number: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("adminPriestDetail.visaNumberLabel")}
                    </span>
                    <Input
                      id="visa_number"
                      type="text"
                      placeholder={t("adminPriestDetail.enterVisaNumber")}
                      value={formData.visa_number}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          visa_number: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("adminPriestDetail.visaCategoryLabel")}
                    </span>
                    <Input
                      id="visa_category"
                      type="text"
                      placeholder={t("adminPriestDetail.enterVisaCategory")}
                      value={formData.visa_category}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          visa_category: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-medium text-black-700">
                      {t("adminPriestDetail.visaExpiryDateLabel")}
                    </span>
                    <Input
                      id="visa_expiry_date"
                      type="date"
                      value={formData.visa_expiry_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          visa_expiry_date: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <div className="flex justify-end gap-2 items-center w-full">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseEdit}
                  disabled={saving}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700"
                  disabled={saving}
                >
                  {saving ? t("common.saving") : t("common.save")}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
