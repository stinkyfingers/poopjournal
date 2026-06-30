import { createContext, Dispatch, PropsWithChildren, SetStateAction, useState } from 'react';

type ErrorContextValue = {
  err: Error | undefined;
  setError: Dispatch<SetStateAction<Error | undefined>>;
};

export const ErrorContext = createContext<ErrorContextValue>({
  err: undefined,
  setError: () => {},
});

export const ErrorProvider = ({ children }: PropsWithChildren) => {
  const [err, setError] = useState<Error | undefined>();
  return (
    <ErrorContext.Provider value={{ err, setError }}>
      {children}
    </ErrorContext.Provider>
  );
};
