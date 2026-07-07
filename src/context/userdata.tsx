import { ApiError, fetchData } from '@/lib/api';
import type { UserData } from '@/types';
import { Food, Poop } from '@/types';
import { useAuth } from '@clerk/clerk-expo';
import { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';
import { ErrorContext } from './error';



type UserDataContextValue = {
  poops: Poop[];
  foods: Food[];
  onRefresh: () => void;
};

export const UserDataContext = createContext<UserDataContextValue>({
  foods: [],
  poops: [],
  onRefresh: () => {},
});

export const UserDataProvider = ({ children }: PropsWithChildren) => {
	const { setError } = useContext(ErrorContext);
  const [foods, setFoods] = useState<Food[]>([]);
  const [poops, setPoops] = useState<Poop[]>([]);
  const [refresh, setRefresh] = useState(false)
	const { getToken, isSignedIn } = useAuth();
	useEffect(() => {
    if (!isSignedIn) return;
		getToken()
			.then((token) => fetchData<UserData>('/userdata', token))
			.then((data) => {
				setFoods(data.foods || []);
				setPoops(data.poops || []);
			})
			.catch((e) => {
				if (e instanceof ApiError && e.status === 401) {
					// clerk handles re-auth
					return;
				}
				setError(e);
			});
  }, [refresh, isSignedIn]);
  const onRefresh = () => setRefresh((val) => !val);
  return (
    <UserDataContext.Provider value={{ foods, poops, onRefresh }}>
      {children}
    </UserDataContext.Provider>
  );
};
