import ErrorText from "@/components/helpers/ErrorText";
import { CurrentStoreState } from "@/services/store/store.state";
import { Checkbox, Typography } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";

const AcceptedTermsStep = () => {
  const store = useRecoilValue(CurrentStoreState);

  const { control, trigger } = useFormContext();

  return (
    <div>
      <Typography.Text>Accept Terms</Typography.Text>

      <div className="grid gap-2">
        <Typography.Text>
          The store <Typography.Text strong> {store?.name} </Typography.Text> is
          required to accept the terms and submit the business profile.
        </Typography.Text>

        <Controller
          name="acceptedTerms"
          control={control}
          rules={{ required: "Accept term is required" }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Checkbox
                {...field}
                disabled={store?.setting?.kycMetadata?.acceptedTerms}
                checked={field.value}
                onChange={(e) => {
                  field.onChange(e);
                  trigger("acceptTerm");
                }}
              >
                <Typography.Text strong>Accept</Typography.Text>
              </Checkbox>
              <ErrorText message={error?.message} />
            </>
          )}
        />
      </div>
    </div>
  );
};

export default AcceptedTermsStep;
