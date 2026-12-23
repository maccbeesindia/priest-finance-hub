import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useTranslation } from "@/i18n/languageContext";
import { supabase } from "@/lib/supabaseClient";
import { showToast } from "@/utils/toaster";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type PriestSalaryTabProps = {
  priestId: string;
  priestName: string;
};

type Salary = {
  id: string;
  priest_id: string;
  salary_amount: number;
  month: string;
  pers_alnce: number;
  km_alnce: number;
  house_rent: number;
  health_insu: number;
  nurs_care_insu: number;
  car_insu: number;
  others: number;
  house_rent_paid: number;
  insurance_paid: number;
  health: number;
  vehicle_insurance: number;
  kfz_unfall_private: number;
  lebens_und: number;
  insurance_other_1: number;
  insurance_other_2: number;
  other_expenses: number;
  total: number;
  created_by: string;
  created_at: string;
};

const INITIAL_SALARY_FORM_STATE = {
  salary_amount: "",
  salary_notes: "",
  pers_alnce: "",
  km_alnce: "",
  house_rent: "",
  health_insu: "",
  nurs_care_insu: "",
  car_insu: "",
  others: "",
  currency: "EUR",
};

export default function PriestSalaryTab({
  priestId,
  priestName,
}: PriestSalaryTabProps) {
  const { t } = useTranslation();
  const startYear: any = 2023;
  const currentYear: any = new Date().getFullYear();
  const [year, setYear] = useState(currentYear.toString());
  const [salary, setSalary] = useState<Salary[]>([]);
  const [loadingSalary, setLoadingSalary] = useState(true);
  const [openSalaryDialog, setOpenSalaryDialog] = useState(false);
  const [salaryError, setSalaryError] = useState<string | null>(null);
  const [salarySummary, setSalarySummary] = useState<{
    total_payout: number;
    priests_recorded: number;
    month: string | null;
  } | null>(null);
  const [startMonth, setStartMonth] = useState(`${currentYear}-01`);
  const [endMonth, setEndMonth] = useState(`${currentYear}-12`);
  const [editingSalaryId, setEditingSalaryId] = useState<string | null>(null);
  const [dialogeMonth, setDialogeMonth] = useState("");
  const [salaryForm, setSalaryForm] = useState<Record<string, string>>(
    INITIAL_SALARY_FORM_STATE,
  );

  const changeYear = async (value: any) => {
    setYear(value);
    setStartMonth(`${value}-01`);
    setEndMonth(`${value}-12`);
    setLoadingSalary(true);
    try {
      const { data: salary, error } = await supabase
        .from("salary")
        .select("*")
        .eq("priest_id", priestId)
        .gte("month", `${value}-01-01`)
        .lte("month", `${value}-12-31`)
        .order("month", { ascending: false });
      if (error) throw error;

      const salaryData = salary ?? [];
      salaryData.forEach((s: any) => {
        s.total =
          (s.pers_alnce || 0) +
          (s.km_alnce || 0) +
          (s.house_rent || 0) +
          (s.health_insu || 0) +
          (s.nurs_care_insu || 0) +
          (s.car_insu || 0) +
          (s.others || 0);
      });
      setSalary(salaryData as Salary[]);
    } catch (error) {
      console.error("Unable to load salary entries:", error);
      setSalary([]);
    } finally {
      setLoadingSalary(false);
    }
  };

  const updateSalaryField = (fieldName: string, value: string) => {
    setSalaryForm((prev) => ({ ...prev, [fieldName]: value }));
  };

  const salaryTotal = useMemo(() => {
    return [
      "pers_alnce",
      "km_alnce",
      "house_rent",
      "health_insu",
      "nurs_care_insu",
      "car_insu",
      "others",
    ].reduce(
      (sum, field) => sum + (parseFloat(salaryForm[field] || "0") || 0),
      0,
    );
  }, [salaryForm]);

  const resetSalaryForm = () => {
    setDialogeMonth(new Date().toISOString().slice(0, 7));
    setSalaryForm(INITIAL_SALARY_FORM_STATE);
    setEditingSalaryId(null);
    setSalaryError(null);
  };
  const handleSalaryAdd = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSalaryError(null);

    if (!priestId || Array.isArray(priestId)) return;
    if (!dialogeMonth) {
      showToast(t("toasts.enterAllRequiredFields"), "error");
      return;
    }

    const monthDate = `${dialogeMonth}-01`;

    if (!editingSalaryId) {
      const { data: existingEntry } = await supabase
        .from("salary")
        .select("id")
        .eq("priest_id", priestId)
        .eq("month", monthDate)
        .maybeSingle();

      if (existingEntry) {
        setSalaryError(t("toasts.salaryEntryExists"));
        return;
      }
    }

    const salaryData: Record<string, any> = {
      priest_id: priestId,
      month: monthDate,
      salary_amount: parseFloat(salaryForm.salary_amount) || 0,
      currency: salaryForm.currency || "EUR",
      pers_alnce: parseFloat(salaryForm.pers_alnce) || 0,
      km_alnce: parseFloat(salaryForm.km_alnce) || 0,
      house_rent: parseFloat(salaryForm.house_rent) || 0,
      health_insu: parseFloat(salaryForm.health_insu) || 0,
      nurs_care_insu: parseFloat(salaryForm.nurs_care_insu) || 0,
      car_insu: parseFloat(salaryForm.car_insu) || 0,
      others: parseFloat(salaryForm.others) || 0,
      salary_notes: salaryForm.salary_notes || null,
    };

    const query = editingSalaryId
      ? supabase.from("salary").update(salaryData).eq("id", editingSalaryId)
      : supabase.from("salary").insert(salaryData);

    const { error: saveError } = await query;

    if (saveError) {
      console.error(saveError);
      setSalaryError(t("toasts.failedToSaveSalary"));
      return;
    }

    showToast(
      editingSalaryId ? t("toasts.salaryUpdated") : t("toasts.salaryAdded"),
      "success",
    );
    await changeYear(year);
    resetSalaryForm();
    setOpenSalaryDialog(false);
  };

  const handleSalaryEdit = async (id: string) => {
    const { data: currentSalary } = await supabase
      .from("salary")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!currentSalary) return;

    setSalaryForm({
      salary_amount:
        currentSalary.salary_amount != null
          ? String(currentSalary.salary_amount)
          : "",
      salary_notes: currentSalary.salary_notes ?? "",
      pers_alnce:
        currentSalary.pers_alnce != null
          ? String(currentSalary.pers_alnce)
          : "",
      km_alnce:
        currentSalary.km_alnce != null ? String(currentSalary.km_alnce) : "",
      house_rent:
        currentSalary.house_rent != null
          ? String(currentSalary.house_rent)
          : "",
      health_insu:
        currentSalary.health_insu != null
          ? String(currentSalary.health_insu)
          : "",
      nurs_care_insu:
        currentSalary.nurs_care_insu != null
          ? String(currentSalary.nurs_care_insu)
          : "",
      car_insu:
        currentSalary.car_insu != null ? String(currentSalary.car_insu) : "",
      others: currentSalary.others != null ? String(currentSalary.others) : "",
      currency: currentSalary.currency ?? "EUR",
    });
    setDialogeMonth(
      currentSalary.month ? currentSalary.month.substring(0, 7) : "",
    );
    setEditingSalaryId(id);
    setOpenSalaryDialog(true);
  };

  useEffect(() => {
    changeYear(year);
  }, [priestId]);

  return (
    <div>
      <div className="w-full border border-gray-200 rounded-lg p-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="flex flex-col">
            <label className="text-xs font-medium text-gray-600 mb-1">
              {t("adminPriestDetail.year")}
            </label>
            <div className="flex gap-2">
              <Select
                value={year}
                onValueChange={(value) => changeYear(value)}
                required
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue
                    placeholder={t("adminPriestDetail.selectYear")}
                  />
                </SelectTrigger>
                <SelectContent>
                  {Array.from(
                    { length: currentYear - startYear + 1 },
                    (_, i: any) => (
                      <SelectItem
                        key={i}
                        value={String(currentYear - i)}
                        className="text-xs"
                      >
                        {currentYear - i}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-end">
            <Button
              size="sm"
              type="button"
              onClick={() => {
                resetSalaryForm();
                setOpenSalaryDialog(true);
              }}
            >
              {t("adminSalary.addSalary")}
            </Button>
          </div>
        </div>
        {loadingSalary ? (
          <p className="py-8 text-center text-sm text-gray-500">
            {t("common.loading")}
          </p>
        ) : salary.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">
            {t("adminSalary.noSalaryEntries")}
          </p>
        ) : (
          salary.map((s) => (
            <Accordion
              key={s.id}
              type="multiple"
              className="w-full border border-gray-200 rounded-lg mt-2"
            >
              <AccordionItem key={s.id} value={`item-${s.id}`}>
                <AccordionTrigger className="py-2">
                  <div className="flex gap-2">
                    <Image src="/bank.svg" alt="arrow" width={26} height={26} />
                    <div className="flex flex-col items-start text-xs">
                      <span>
                        {new Date(s.month).toLocaleDateString(undefined, {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="text-xs">€ {s.salary_amount}</span>
                    </div>
                  </div>
                </AccordionTrigger>

                <AccordionContent className="p-2">
                  <section className="border border-gray-200 rounded-lg">
                    <Table className="w-full">
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-2/4">
                            {t("adminPriestDetail.item")}
                          </TableHead>
                          <TableHead className="text-right pr-4">
                            {t("common.amount")}
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="text-[1rem]">
                            {t("adminSalary.sum")}
                          </TableCell>
                          <TableCell className="text-right text-[1rem] pr-4">
                            € {s.salary_amount ?? 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-[1rem]">
                            {t("adminSalary.personalAllowance")}
                          </TableCell>
                          <TableCell className="text-right text-[1rem] pr-4">
                            € {s.pers_alnce ?? 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-[1rem]">
                            {t("adminSalary.kmAllowance")}
                          </TableCell>
                          <TableCell className="text-right text-[1rem] pr-4">
                            € {s.km_alnce ?? 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-[1rem]">
                            {t("adminSalary.houseRent")}
                          </TableCell>
                          <TableCell className="text-right text-[1rem] pr-4">
                            € {s.house_rent ?? 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-[1rem]">
                            {t("adminSalary.healthInsurance")}
                          </TableCell>
                          <TableCell className="text-right text-[1rem] pr-4">
                            € {s.health_insu ?? 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-[1rem]">
                            {t("adminSalary.nurseCareInsurance")}
                          </TableCell>
                          <TableCell className="text-right text-[1rem] pr-4">
                            € {s.nurs_care_insu ?? 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-[1rem]">
                            {t("adminSalary.carInsurance")}
                          </TableCell>
                          <TableCell className="text-right text-[1rem] pr-4">
                            € {s.car_insu ?? 0}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-[1rem]">
                            {t("adminSalary.others")}
                          </TableCell>
                          <TableCell className="text-right text-[1rem] pr-4">
                            € {s.others ?? 0}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                      <TableFooter>
                        <TableRow>
                          <TableCell className="text-xl">
                            {t("adminPriestDetail.total")}
                          </TableCell>
                          <TableCell className="text-right text-xl pr-4">
                            {" "}
                            <span className="text-xs text-gray-500">
                              {t("adminSalary.sum")} + {t("adminSalary.total")}
                              <br /> ({s.total} + {s.salary_amount})
                            </span>{" "}
                            € {s.total + s.salary_amount}
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    </Table>
                  </section>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ))
        )}
      </div>

      <div className="overflow-auto">
        <Dialog
          open={openSalaryDialog}
          onOpenChange={(isOpen) => {
            setOpenSalaryDialog(isOpen);
            if (!isOpen) {
              resetSalaryForm();
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingSalaryId
                  ? t("adminSalary.editSalary")
                  : t("adminSalary.addSalaryTitle")}
              </DialogTitle>
            </DialogHeader>
            {salaryError && (
              <div className="bg-red-50 border text-sm border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center ">
                {salaryError}
                <button
                  className="text-red-700"
                  onClick={() => setSalaryError(null)}
                >
                  {" "}
                  x
                </button>
              </div>
            )}
            <form
              onSubmit={handleSalaryAdd}
              className="bg-white flex flex-wrap gap-3 items-end"
            >
              <div className="flex flex-col gap-2 border border-gray-200 rounded-lg px-2 w-full">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col flex-1 py-3 w-full">
                    <label className="text-xs font-medium text-gray-600 mb-1">
                      {t("common.month")}
                    </label>
                    <input
                      type="month"
                      className="input"
                      min="1997-01"
                      max="2030-12"
                      value={dialogeMonth}
                      onChange={(e) => setDialogeMonth(e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex flex-col py-3 w-full ">
                    <label className="text-xs font-medium text-gray-600 mb-1">
                      {t("common.priest")}
                    </label>
                    <span className="text-sm font-medium p-2 border bg-gray-300 rounded-md">
                      {priestName ?? String(priestId)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 border border-gray-200 rounded-lg w-full max-h-[350px] overflow-y-auto p-2">
                <div className="flex flex-col w-full">
                  <label className="text-xs font-medium text-gray-600 mb-1">
                    {t("adminSalary.sum")}
                  </label>
                  <input
                    type="number"
                    className="input"
                    onChange={(e) =>
                      updateSalaryField("salary_amount", e.target.value)
                    }
                    value={salaryForm.salary_amount}
                    step="0.01"
                    placeholder={t("adminSalary.amountColumn")}
                  />
                </div>

                <div className="flex flex-col w-full">
                  <label className="text-xs font-medium text-gray-600 mb-1">
                    {t("adminSalary.salaryPaid")}
                  </label>
                  <input
                    type="number"
                    className="input"
                    onChange={(e) =>
                      updateSalaryField("pers_alnce", e.target.value)
                    }
                    value={salaryForm.pers_alnce}
                    step="0.01"
                    placeholder={t("adminSalary.amountColumn")}
                  />
                </div>

                <div className="flex flex-col w-full">
                  <label className="text-xs font-medium text-gray-600 mb-1">
                    {t("adminSalary.kMAllowance")}
                  </label>
                  <input
                    type="number"
                    className="input"
                    onChange={(e) =>
                      updateSalaryField("km_alnce", e.target.value)
                    }
                    value={salaryForm.km_alnce}
                    step="0.01"
                    placeholder={t("adminSalary.amountColumn")}
                  />
                </div>

                <div className="flex flex-col w-full">
                  <label className="text-xs font-medium text-gray-600 mb-1">
                    {t("adminSalary.houseRent")}
                  </label>
                  <input
                    type="number"
                    className="input"
                    onChange={(e) =>
                      updateSalaryField("house_rent", e.target.value)
                    }
                    value={salaryForm.house_rent}
                    step="0.01"
                    placeholder={t("adminSalary.amountColumn")}
                  />
                </div>

                <div className="flex flex-col w-full">
                  <label className="text-xs font-medium text-gray-600 mb-1">
                    {t("adminSalary.healthInsurance")}
                  </label>
                  <input
                    type="number"
                    className="input"
                    onChange={(e) =>
                      updateSalaryField("health_insu", e.target.value)
                    }
                    value={salaryForm.health_insu}
                    step="0.01"
                    placeholder={t("adminSalary.amountColumn")}
                  />
                </div>

                <div className="flex flex-col w-full">
                  <label className="text-xs font-medium text-gray-600 mb-1">
                    {t("adminSalary.nurseCareInsurance")}
                  </label>
                  <input
                    type="number"
                    className="input"
                    onChange={(e) =>
                      updateSalaryField("nurs_care_insu", e.target.value)
                    }
                    value={salaryForm.nurs_care_insu}
                    step="0.01"
                    placeholder={t("adminSalary.amountColumn")}
                  />
                </div>

                <div className="flex flex-col w-full">
                  <label className="text-xs font-medium text-gray-600 mb-1">
                    {t("adminSalary.carInsurance")}
                  </label>
                  <input
                    type="number"
                    className="input"
                    onChange={(e) =>
                      updateSalaryField("car_insu", e.target.value)
                    }
                    value={salaryForm.car_insu}
                    step="0.01"
                    placeholder={t("adminSalary.amountColumn")}
                  />
                </div>

                <div className="flex flex-col w-full">
                  <label className="text-xs font-medium text-gray-600 mb-1">
                    {t("adminSalary.others")}
                  </label>
                  <input
                    type="number"
                    className="input"
                    onChange={(e) =>
                      updateSalaryField("others", e.target.value)
                    }
                    value={salaryForm.others}
                    step="0.01"
                    placeholder={t("adminSalary.amountColumn")}
                  />
                </div>
              </div>

              <div className="flex flex-col w-full">
                <label className="text-xs font-medium text-gray-600 mb-1">
                  {t("common.notes")}{" "}
                  <span className="font-normal">{t("common.optional")}</span>
                </label>
                <input
                  type="text"
                  className="input"
                  onChange={(e) =>
                    updateSalaryField("salary_notes", e.target.value)
                  }
                  value={salaryForm.salary_notes}
                  placeholder={t("common.notesPlaceholder")}
                />
              </div>
            </form>
            <DialogFooter>
              <div className="flex justify-between gap-2 items-center w-full">
                <div className="flex gap-2 w-full max-w-[15rem] overflow-hidden ellipsis items-center">
                  <label className="text-lg font-medium text-gray-600 mb-1">
                    {t("adminSalary.total")} : € {salaryTotal.toFixed(2)}
                  </label>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={() => setOpenSalaryDialog(false)}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button
                    size="sm"
                    type="submit"
                    className="btn"
                    onClick={handleSalaryAdd}
                  >
                    {editingSalaryId
                      ? t("adminSalary.updateSalary")
                      : t("adminSalary.addSalary")}
                  </Button>
                </div>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
