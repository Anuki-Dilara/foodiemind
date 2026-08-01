import { createContext, useContext, useState, useCallback } from 'react';

const RefreshContext = createContext(null);

export function RefreshProvider({ children }) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [shoppingListRefreshKey, setShoppingListRefreshKey] = useState(0);

  const refreshInventory = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  const refreshShoppingList = useCallback(() => {
    setShoppingListRefreshKey(prev => prev + 1);
  }, []);

  const refreshAll = useCallback(() => {
    refreshInventory();
    refreshShoppingList();
  }, [refreshInventory, refreshShoppingList]);

  return (
    <RefreshContext.Provider value={{ 
      refreshKey, 
      shoppingListRefreshKey,
      refreshInventory, 
      refreshShoppingList, 
      refreshAll 
    }}>
      {children}
    </RefreshContext.Provider>
  );
}

export function useRefresh() {
  const context = useContext(RefreshContext);
  if (!context) {
    throw new Error('useRefresh must be used within a RefreshProvider');
  }
  return context;
}
