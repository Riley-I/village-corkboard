"use client";

import { useActionState } from "react";

import { updateProfile, type ProfileState } from "@/app/profile/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: ProfileState = { status: "idle" };

type ProfileFormProps = {
  displayName: string;
  villageId: string;
  villages: { id: string; name: string; province: string | null }[];
};

export function ProfileForm({
  displayName,
  villageId,
  villages,
}: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(
    updateProfile,
    initialState
  );

  const values = state.values ?? { displayName, villageId };

  return (
    <form action={formAction} noValidate>
      <label htmlFor="displayName" className="text-sm font-semibold">
        Name
      </label>

      <p id="name-hint" className="mt-1 text-sm text-muted-foreground">
        Neighbours will see this. A first name is fine.
      </p>

      {/* Keys remount the fields so saved values survive the form reset. */}
      <Input
        key={`name-${values.displayName}`}
        id="displayName"
        name="displayName"
        autoComplete="given-name"
        required
        maxLength={60}
        defaultValue={values.displayName}
        aria-invalid={state.nameError ? true : undefined}
        aria-describedby={state.nameError ? "name-hint name-error" : "name-hint"}
        className="mt-2 h-12 bg-paper px-4"
      />

      {state.nameError && (
        <p
          id="name-error"
          role="alert"
          className="mt-2 text-sm font-medium text-destructive"
        >
          {state.nameError}
        </p>
      )}

      <label
        htmlFor="villageId"
        className="mt-6 block text-sm font-semibold"
      >
        Home community
      </label>

      <p id="village-hint" className="mt-1 text-sm text-muted-foreground">
        Just the town. Never your address.
      </p>

      <select
        key={`village-${values.villageId}`}
        id="villageId"
        name="villageId"
        defaultValue={values.villageId}
        aria-describedby="village-hint"
        className="mt-2 h-12 w-full rounded-4xl border border-input bg-paper px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
      >
        <option value="">Choose a community</option>

        {villages.map((village) => (
          <option key={village.id} value={village.id}>
            {village.province
              ? `${village.name}, ${village.province}`
              : village.name}
          </option>
        ))}
      </select>

      <Button type="submit" disabled={pending} className="mt-6 h-12 w-full">
        {pending ? "Saving..." : "Save profile"}
      </Button>

      <p
        role="status"
        className={`mt-3 text-sm font-medium ${
          state.status === "error" ? "text-destructive" : "text-garden"
        }`}
      >
        {pending ? "" : state.message}
      </p>
    </form>
  );
}
