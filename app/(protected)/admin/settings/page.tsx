// app/(protected)/admin/settings/page.tsx

"use client"

import { useEffect, useState } from "react"
import { useSettings, useUpdateSettings } from "@/features/settings"
import { renderCopyMessage, SAMPLE_SALE_PREVIEW } from "@/lib/copy-message"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel, FieldDescription } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import axios from "axios"

const PLACEHOLDERS = [
    { token: "[buyer]", desc: "Buyer name" },
    { token: "[items]", desc: "Items with net price + PF note, bundles grouped" },
    { token: "[items_simple]", desc: "Items with price only, no payment details" },
    { token: "[items_detailed]", desc: "Items with original → net price, [COD] or [PF, -₱X] per line" },
    { token: "[total]", desc: "Total amount" },
    { token: "[freebies]", desc: "Freebie count" },
    { token: "[payment]", desc: "Payment type (COD / Payment First / Mixed)" },
    { token: "[platform]", desc: "Platform(s)" },
    { token: "[shift]", desc: "Shift type (Morning / Afternoon / Evening)" },
    { token: "[date]", desc: "Business date" },
    { token: "[seller]", desc: "Seller name" },
]

function SectionHeader({ title, description }: { title: string; description?: string }) {
    return (
        <div className="mb-4">
            <h2 className="text-base font-semibold text-foreground font-heading">{title}</h2>
            {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
        </div>
    )
}

export default function AdminSettingsPage() {
    const { data: settings, isLoading } = useSettings()
    const mutation = useUpdateSettings()

    // Local form state
    const [freebieThreshold, setFreebieThreshold] = useState(800)
    const [pfDiscountDefault, setPfDiscountDefault] = useState(50)
    const [morningStart, setMorningStart] = useState(5)
    const [morningEnd, setMorningEnd] = useState(10)
    const [afternoonStart, setAfternoonStart] = useState(11)
    const [afternoonEnd, setAfternoonEnd] = useState(17)
    const [eveningStart, setEveningStart] = useState(18)
    const [eveningEnd, setEveningEnd] = useState(24)
    const [similarityThreshold, setSimilarityThreshold] = useState(0.3)
    const [dailyEmailEnabled, setDailyEmailEnabled] = useState(false)
    const [dailyEmailRecipients, setDailyEmailRecipients] = useState("")
    const [dailyEmailTime, setDailyEmailTime] = useState("23:59")
    const [copyTemplate, setCopyTemplate] = useState("")
    const [agingAlertDays, setAgingAlertDays] = useState(3)
    const [autoTagEnabled, setAutoTagEnabled] = useState(true)
    const [autoTagThreshold, setAutoTagThreshold] = useState(5)

    // Sync from server
    useEffect(() => {
        if (!settings) return
        setFreebieThreshold(settings.freebie_threshold)
        setPfDiscountDefault(settings.pf_discount_default)
        setMorningStart(settings.shift_morning_start)
        setMorningEnd(settings.shift_morning_end)
        setAfternoonStart(settings.shift_afternoon_start)
        setAfternoonEnd(settings.shift_afternoon_end)
        setEveningStart(settings.shift_evening_start)
        setEveningEnd(settings.shift_evening_end)
        setSimilarityThreshold(settings.buyer_similarity_threshold)
        setDailyEmailEnabled(settings.daily_email_enabled)
        setDailyEmailRecipients(settings.daily_email_recipients)
        setDailyEmailTime(settings.daily_email_time)
        setCopyTemplate(settings.copy_message_template)
        setAgingAlertDays(settings.aging_alert_days)
        setAutoTagEnabled(settings.auto_tag_enabled)
        setAutoTagThreshold(settings.auto_tag_purchase_threshold)
    }, [settings])

    function getErrorMessage(error: unknown): string | null {
        if (!error) return null
        if (axios.isAxiosError(error)) return error.response?.data?.error ?? "Something went wrong"
        if (error instanceof Error) return error.message
        return "Something went wrong"
    }

    function handleSave(section: Partial<Parameters<typeof mutation.mutate>[0]>) {
        mutation.mutate(section)
    }

    const previewMessage = copyTemplate
        ? renderCopyMessage(copyTemplate, SAMPLE_SALE_PREVIEW)
        : ""

    if (isLoading) {
        return (
            <div className="px-6 py-10 max-w-2xl mx-auto">
                <p className="text-sm text-muted-foreground">Loading settings…</p>
            </div>
        )
    }

    return (
        <div className="px-6 py-10 max-w-2xl mx-auto space-y-10">

            <div>
                <h1 className="text-2xl font-semibold text-foreground font-heading">Settings</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Configure system-wide defaults and features.
                </p>
            </div>

            {getErrorMessage(mutation.error) && (
                <div className="px-3 py-2 bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                    {getErrorMessage(mutation.error)}
                </div>
            )}

            {mutation.isSuccess && (
                <div className="px-3 py-2 bg-green-50 border border-green-200 text-green-700 text-sm">
                    Settings saved.
                </div>
            )}

            {/* ── Copy Message Template ──────────────────────────────────────────── */}
            <section className="border-b border-border pb-10">
                <SectionHeader
                    title="Copy message template"
                    description="The message copied to clipboard when sellers tap 'Copy message' on a transaction."
                />

                <div className="space-y-4">
                    <Field>
                        <FieldLabel>Template</FieldLabel>
                        <textarea
                            value={copyTemplate}
                            onChange={(e) => setCopyTemplate(e.target.value)}
                            rows={8}
                            className="w-full border border-input bg-background px-3 py-2 text-sm font-mono resize-y focus:outline-none focus:ring-1 focus:ring-ring"
                        />
                    </Field>

                    {/* Placeholder reference */}
                    <div className="border border-border p-3">
                        <p className="text-xs font-medium text-foreground mb-2">Available placeholders</p>
                        <div className="grid grid-cols-2 gap-1">
                            {PLACEHOLDERS.map((p) => (
                                <div key={p.token} className="flex items-center gap-2 text-xs">
                                    <code className="text-primary font-mono">{p.token}</code>
                                    <span className="text-muted-foreground">{p.desc}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Preview */}
                    {previewMessage && (
                        <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1.5">Preview (sample data)</p>
                            <pre className="text-xs bg-muted/30 border border-border p-3 whitespace-pre-wrap font-sans">
                                {previewMessage}
                            </pre>
                        </div>
                    )}

                    <Button
                        onClick={() => handleSave({ copy_message_template: copyTemplate })}
                        disabled={mutation.isPending}
                    >
                        {mutation.isPending ? "Saving…" : "Save template"}
                    </Button>
                </div>
            </section>

            {/* ── Freebie Formula ───────────────────────────────────────────────── */}
            <section className="border-b border-border pb-10">
                <SectionHeader
                    title="Freebie formula"
                    description="A freebie is automatically added for every X pesos a buyer spends in one transaction."
                />
                <div className="flex items-end gap-3">
                    <Field className="max-w-xs">
                        <FieldLabel htmlFor="freebie-threshold">Spend threshold (₱)</FieldLabel>
                        <FieldDescription>1 freebie per ₱X spent</FieldDescription>
                        <Input
                            id="freebie-threshold"
                            type="number"
                            min={1}
                            value={freebieThreshold}
                            onChange={(e) => setFreebieThreshold(parseInt(e.target.value) || 800)}
                        />
                    </Field>
                    <Button
                        onClick={() => handleSave({ freebie_threshold: freebieThreshold })}
                        disabled={mutation.isPending}
                    >
                        Save
                    </Button>
                </div>
            </section>

            {/* ── Default PF Discount ───────────────────────────────────────────── */}
            <section className="border-b border-border pb-10">
                <SectionHeader
                    title="Default Payment First discount"
                    description="Suggested discount amount when a seller switches an item to Payment First. Seller can override per item."
                />
                <div className="flex items-end gap-3">
                    <Field className="max-w-xs">
                        <FieldLabel htmlFor="pf-discount">Default PF discount (₱)</FieldLabel>
                        <Input
                            id="pf-discount"
                            type="number"
                            min={0}
                            value={pfDiscountDefault}
                            onChange={(e) => setPfDiscountDefault(parseFloat(e.target.value) || 0)}
                        />
                    </Field>
                    <Button
                        onClick={() => handleSave({ pf_discount_default: pfDiscountDefault })}
                        disabled={mutation.isPending}
                    >
                        Save
                    </Button>
                </div>
            </section>

            {/* ── Shift Windows ─────────────────────────────────────────────────── */}
            <section className="border-b border-border pb-10">
                <SectionHeader
                    title="Shift windows"
                    description="Time ranges for each shift slot, in 24-hour Asia/Manila time."
                />
                <div className="space-y-4">
                    {[
                        { label: "Morning", start: morningStart, end: morningEnd, setStart: setMorningStart, setEnd: setMorningEnd, saveKey: { shift_morning_start: morningStart, shift_morning_end: morningEnd } },
                        { label: "Afternoon", start: afternoonStart, end: afternoonEnd, setStart: setAfternoonStart, setEnd: setAfternoonEnd, saveKey: { shift_afternoon_start: afternoonStart, shift_afternoon_end: afternoonEnd } },
                        { label: "Evening", start: eveningStart, end: eveningEnd, setStart: setEveningStart, setEnd: setEveningEnd, saveKey: { shift_evening_start: eveningStart, shift_evening_end: eveningEnd } },
                    ].map((shift) => (
                        <div key={shift.label} className="flex items-end gap-3">
                            <Field className="w-28">
                                <FieldLabel>{shift.label} start</FieldLabel>
                                <Input
                                    type="number"
                                    min={0}
                                    max={23}
                                    value={shift.start}
                                    onChange={(e) => shift.setStart(parseInt(e.target.value) || 0)}
                                />
                            </Field>
                            <Field className="w-28">
                                <FieldLabel>{shift.label} end</FieldLabel>
                                <Input
                                    type="number"
                                    min={0}
                                    max={24}
                                    value={shift.end}
                                    onChange={(e) => shift.setEnd(parseInt(e.target.value) || 0)}
                                />
                            </Field>
                            <Button
                                onClick={() => handleSave(shift.saveKey)}
                                disabled={mutation.isPending}
                            >
                                Save
                            </Button>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── Buyer Duplicate Threshold ─────────────────────────────────────── */}
            <section className="border-b border-border pb-10">
                <SectionHeader
                    title="Buyer duplicate warning threshold"
                    description="How similar two buyer names need to be before showing a warning (0 = very loose, 1 = exact match only). Default: 0.3"
                />
                <div className="flex items-end gap-3">
                    <Field className="max-w-xs">
                        <FieldLabel htmlFor="similarity">Similarity threshold (0–1)</FieldLabel>
                        <Input
                            id="similarity"
                            type="number"
                            min={0}
                            max={1}
                            step={0.05}
                            value={similarityThreshold}
                            onChange={(e) => setSimilarityThreshold(parseFloat(e.target.value) || 0.3)}
                        />
                    </Field>
                    <Button
                        onClick={() => handleSave({ buyer_similarity_threshold: similarityThreshold })}
                        disabled={mutation.isPending}
                    >
                        Save
                    </Button>
                </div>
            </section>

            {/* ── Aging Alert ───────────────────────────────────────────────────── */}
            <section className="border-b border-border pb-10">
                <SectionHeader
                    title="Aging alert threshold"
                    description="Flag items in 'Completed' status that have been waiting for reconciliation longer than this many days."
                />
                <div className="flex items-end gap-3">
                    <Field className="max-w-xs">
                        <FieldLabel htmlFor="aging-days">Days before alert</FieldLabel>
                        <Input
                            id="aging-days"
                            type="number"
                            min={1}
                            value={agingAlertDays}
                            onChange={(e) => setAgingAlertDays(parseInt(e.target.value) || 3)}
                        />
                    </Field>
                    <Button
                        onClick={() => handleSave({ aging_alert_days: agingAlertDays })}
                        disabled={mutation.isPending}
                    >
                        Save
                    </Button>
                </div>
            </section>

            {/* ── Auto-tagging ──────────────────────────────────────────────────── */}
            <section className="border-b border-border pb-10">
                <SectionHeader
                    title="Frequent buyer auto-tagging"
                    description="Automatically assign the 'Frequent Buyer' tag when a buyer crosses the purchase count threshold."
                />
                <div className="space-y-4">
                    <Field orientation="horizontal">
                        <div className="flex-1">
                            <FieldLabel htmlFor="auto-tag-toggle">Enable auto-tagging</FieldLabel>
                        </div>
                        <Switch
                            id="auto-tag-toggle"
                            checked={autoTagEnabled}
                            onCheckedChange={setAutoTagEnabled}
                        />
                    </Field>

                    {autoTagEnabled && (
                        <Field className="max-w-xs">
                            <FieldLabel htmlFor="auto-tag-threshold">Purchase count threshold</FieldLabel>
                            <FieldDescription>
                                Tag buyer as Frequent Buyer after X completed sales
                            </FieldDescription>
                            <Input
                                id="auto-tag-threshold"
                                type="number"
                                min={1}
                                value={autoTagThreshold}
                                onChange={(e) => setAutoTagThreshold(parseInt(e.target.value) || 5)}
                            />
                        </Field>
                    )}

                    <Button
                        onClick={() => handleSave({
                            auto_tag_enabled: autoTagEnabled,
                            auto_tag_purchase_threshold: autoTagThreshold,
                        })}
                        disabled={mutation.isPending}
                    >
                        Save
                    </Button>
                </div>
            </section>

            {/* ── Daily Sales Email ─────────────────────────────────────────────── */}
            <section className="pb-10">
                <SectionHeader
                    title="Daily sales email"
                    description="Automatically send a daily sales summary with CSV attachment to the configured recipients."
                />
                <div className="space-y-4">
                    <Field orientation="horizontal">
                        <div className="flex-1">
                            <FieldLabel htmlFor="daily-email-toggle">Enable daily email</FieldLabel>
                            <FieldDescription>
                                Requires email provider to be configured in{" "}
                                <code className="text-xs">lib/email/mailer.ts</code>
                            </FieldDescription>
                        </div>
                        <Switch
                            id="daily-email-toggle"
                            checked={dailyEmailEnabled}
                            onCheckedChange={setDailyEmailEnabled}
                        />
                    </Field>

                    {dailyEmailEnabled && (
                        <>
                            <Field>
                                <FieldLabel htmlFor="email-recipients">Recipients</FieldLabel>
                                <FieldDescription>Comma-separated email addresses</FieldDescription>
                                <Input
                                    id="email-recipients"
                                    type="text"
                                    placeholder="owner@example.com, manager@example.com"
                                    value={dailyEmailRecipients}
                                    onChange={(e) => setDailyEmailRecipients(e.target.value)}
                                />
                            </Field>

                            <Field className="max-w-xs">
                                <FieldLabel htmlFor="email-time">Send time (Manila time)</FieldLabel>
                                <Input
                                    id="email-time"
                                    type="time"
                                    value={dailyEmailTime}
                                    onChange={(e) => setDailyEmailTime(e.target.value)}
                                />
                            </Field>
                        </>
                    )}

                    <Button
                        onClick={() =>
                            handleSave({
                                daily_email_enabled: dailyEmailEnabled,
                                daily_email_recipients: dailyEmailRecipients,
                                daily_email_time: dailyEmailTime,
                            })
                        }
                        disabled={mutation.isPending}
                    >
                        {mutation.isPending ? "Saving…" : "Save email settings"}
                    </Button>
                </div>
            </section>

        </div>
    )
}