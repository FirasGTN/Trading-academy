export const D17_CONFIG = {
  walletAddress:
    // process.env.REACT_APP_D17_WALLET_ADDRESS ||
    "22582321",
  network: process.env.REACT_APP_D17_NETWORK || "TRC20",
  currency: process.env.REACT_APP_D17_CURRENCY || "TND",
};

/**
 * Get human-readable payment instructions for D17 bank/wallet transfer.
 * @param {Object} params
 * @param {number} params.amount
 * @param {string} params.courseTitle
 * @returns {Object}
 */
export const getPaymentInstructions = ({ amount, courseTitle }) => {
  const { walletAddress, network, currency } = D17_CONFIG;
  return {
    walletAddress,
    network,
    currency,
    amount,
    courseTitle,
    instructions: [
      `1. Transfer exactly ${amount} ${currency} to the wallet address below.`,
      `2. Use the ${network} network only — transfers on other networks may be lost.`,
      `3. After sending, take a clear screenshot of the successful transaction.`,
      `4. Upload the screenshot on this page and click "Submit Payment Proof".`,
    ],
  };
};
