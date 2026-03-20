import { convertForSubmit } from "./convertForSubmit";

export function useWeeklySubmit({ enableSubmit }) {
  const [payload, setPayload] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const submitWeeklyData = (finalPayload) => {
    setPayload(convertForSubmit(finalPayload));
    enableSubmit();
  };

  return {
    payload,
    submitSuccess,
    setSubmitSuccess,
    submitWeeklyData,
  };
}
