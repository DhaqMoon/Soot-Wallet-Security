/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Dashboard } from "./components/Dashboard";
import { Web3ModalProvider } from "./context/Web3Modal";

export default function App() {
  return (
    <Web3ModalProvider>
      <Dashboard />
    </Web3ModalProvider>
  );
}
