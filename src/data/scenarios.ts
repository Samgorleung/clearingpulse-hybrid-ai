import { TradeException } from '../types/settlement';

export const INITIAL_TRADE_EXCEPTIONS: TradeException[] = [
  {
    id: 'exc-01',
    tradeRef: 'TRD-2026-88412',
    isin: 'NL0010273215',
    ticker: 'ASML.AS',
    notionalCurrency: 'EUR',
    notionalAmount: 14200000,
    counterpartyBic: 'DEUTDEFFXXX',
    safekeepingAccount: 'SAFE-CBF-77419082',
    isoFailCode: 'LACK',
    hoursToCutOff: 1.15,
    csdrDailyPenaltyEur: 1420,
    isMultiLegNetting: false,
    status: 'UNTRIAGED',
    instrumentType: 'EQUITY',
    csdVenue: 'T2S_CLEARSTREAM',
    availablePartialPct: 82,
    complexityScore: 4,
    rawSwiftPayload: `{1:F01DEUTDEFFAXXX8841200123}{2:O5481412261114ZYXWVUTSAXXX88412001232611141412N}{4:
:16R:GENL
:20C::SEME//TRD-2026-88412
:23G:INST
:98C::PREP//20261114141205
:16R:LINK
:20C::RELA//CLM-ASML-99201
:16S:LINK
:16R:STAT
:25D::SETT//PEND
:16R:REAS
:24B::PEND//LACK
:70D::REAS//SHORT DELIVERING INVENTORY AT CLEARSTREAM CBF ACCOUNT SAFE-CBF-77419082. AVAILABLE PARTIAL LOT 82 PCT. COUNTERPARTY DESK: H.WEBER@DEUTDEFF.DE
:16S:REAS
:16S:STAT
:16S:GENL
:16R:SETTRAN
:35B:ISIN NL0010273215
ASML HOLDING N.V. ORD EUR 0.09
:36B::SETT//UNIT/17750,
:19A::SETT//EUR14200000,00
:97A::SAFE//SAFE-CBF-77419082
:95P::DEAG//DEUTDEFFXXX
:95P::REAG//BNPAFRPPXXX
:98A::SETT//20261114
:16S:SETTRAN
-}`,
  },
  {
    id: 'exc-02',
    tradeRef: 'TRD-2026-88431',
    isin: 'DE0007236101',
    ticker: 'SIE.DE',
    notionalCurrency: 'EUR',
    notionalAmount: 32000000,
    counterpartyBic: 'UBSWCHZH80A',
    safekeepingAccount: 'SAFE-SIX-44901288',
    isoFailCode: 'LACK',
    hoursToCutOff: 0.65,
    csdrDailyPenaltyEur: 3200,
    isMultiLegNetting: true,
    status: 'UNTRIAGED',
    instrumentType: 'EQUITY',
    csdVenue: 'SIX_SIS',
    availablePartialPct: 54,
    complexityScore: 9,
    rawSwiftPayload: `{1:F01UBSWCHZHA80A8843100991}{2:O5481505261114ZYXWVUTSAXXX88431009912611141505N}{4:
:16R:GENL
:20C::SEME//TRD-2026-88431
:23G:INST
:16R:LINK
:20C::POOL//NET-TRI-88431-LEG1
:20C::PREV//TRD-2026-88429-USD
:20C::RELA//TRD-2026-88430-GBP
:16S:LINK
:16R:STAT
:25D::SETT//PEND
:16R:REAS
:24B::PEND//LACK
:70D::REAS//3-LEG CROSS-CURRENCY TRIANGULAR NETTING LOCKUP BETWEEN UBSWCHZH80A, BARCGB22XXX AND PARBFRPPXXX. UPSTREAM LEG TRD-2026-88429 BLOCKED ON COLLATERAL SUBSTITUTION AT SAFE-SIX-44901288. CONTACT: M.KELLER@UBS.COM
:16S:REAS
:16S:STAT
:16S:GENL
:16R:SETTRAN
:35B:ISIN DE0007236101
SIEMENS AG NA O.N.
:36B::SETT//UNIT/172000,
:19A::SETT//EUR32000000,00
:97A::SAFE//SAFE-SIX-44901288
:95P::DEAG//UBSWCHZH80A
:98A::SETT//20261114
:16S:SETTRAN
-}`,
  },
  {
    id: 'exc-03',
    tradeRef: 'TRD-2026-88419',
    isin: 'DE000BU2Z015',
    ticker: 'DBR 2.6% 33',
    notionalCurrency: 'EUR',
    notionalAmount: 48500000,
    counterpartyBic: 'BNPAFRPPXXX',
    safekeepingAccount: 'SAFE-ECLR-30918271',
    isoFailCode: 'MONY',
    hoursToCutOff: 0.85,
    csdrDailyPenaltyEur: 2425,
    isMultiLegNetting: true,
    status: 'UNTRIAGED',
    instrumentType: 'SOVEREIGN_BOND',
    csdVenue: 'EUROCLEAR_BANK',
    availablePartialPct: 100,
    complexityScore: 8,
    rawSwiftPayload: `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:sese.024.001.11">
  <SctiesSttlmTxStsAdvc>
    <TxId>
      <AcctOwnrTxId>TRD-2026-88419</AcctOwnrTxId>
      <PoolgId>REPO-GC-BUND-771</PoolgId>
    </TxId>
    <SttlmSts>
      <Pdg>
        <Rsn>
          <Cd>MONY</Cd>
          <AddtlRsnInf>INSUFFICIENT INTRADAY T2S DEDICATED CASH ACCOUNT (DCA) CAP AT BNPAFRPPXXX SAFEKEEPING SAFE-ECLR-30918271. LINKED GC REPO LEG EUR 48,500,000.00 AWAITING CENTRAL BANK AUTO-COLLATERALISATION.</AddtlRsnInf>
        </Rsn>
      </Pdg>
    </SttlmSts>
    <TxDtls>
      <FinInstrmId><ISIN>DE000BU2Z015</ISIN><Desc>BUNDESREP.DEUTSCHLAND ANL.V.2023(2033)</Desc></FinInstrmId>
      <SttlmAmt Ccy="EUR">48500000.00</SttlmAmt>
      <SfkpgAcct><Id>SAFE-ECLR-30918271</Id></SfkpgAcct>
      <DlvrngSttlmPties><Dpstry><AnyBIC>BNPAFRPPXXX</AnyBIC></Dpstry></DlvrngSttlmPties>
    </TxDtls>
  </SctiesSttlmTxStsAdvc>
</Document>`,
  },
  {
    id: 'exc-04',
    tradeRef: 'TRD-2026-88425',
    isin: 'DE0007164600',
    ticker: 'SAP.DE',
    notionalCurrency: 'EUR',
    notionalAmount: 9600000,
    counterpartyBic: 'SOCGFRPPXXX',
    safekeepingAccount: 'MALFORMED_NULL',
    isoFailCode: 'NORE',
    hoursToCutOff: 1.55,
    csdrDailyPenaltyEur: 960,
    isMultiLegNetting: false,
    status: 'UNTRIAGED',
    instrumentType: 'EQUITY',
    csdVenue: 'T2S_CLEARSTREAM',
    availablePartialPct: 75,
    complexityScore: 5,
    rawSwiftPayload: `{1:F01SOCGFRPPAXXX8842500412}{2:O5481440261114ZYXWVUTSAXXX88425004122611141440N}{4:
:16R:GENL
:20C::SEME//TRD-2026-88425
:23G:INST
:16R:STAT
:25D::SETT//PEND
:16R:REAS
:24B::PEND//NORE
:70E::SPRO//UNMAPPED LEGACY FAIL CODE NORE. NARRATIVE OVERRIDE: SHORT INVENTORY LACK OF 43,600 SAP ORD SHARES AT SUB-CUSTODIAN CLEARSTREAM ACCT SAFE-CBF-55812099. PARTIAL INVENTORY 75 PCT READY. OPS CONTACT: L.DUPONT@SOCGEN.COM
:16S:REAS
:16S:STAT
:16S:GENL
:16R:SETTRAN
:35B:ISIN DE0007164600
SAP SE O.N.
:19A::SETT//EUR9600000,00
:97A::SAFE//
:95P::DEAG//SOCGFRPPXXX
:16S:SETTRAN
-}`,
  },
  {
    id: 'exc-05',
    tradeRef: 'TRD-2026-88440',
    isin: 'FR0000121014',
    ticker: 'MC.PA',
    notionalCurrency: 'EUR',
    notionalAmount: 18400000,
    counterpartyBic: 'PARBFRPPXXX',
    safekeepingAccount: 'SAFE-ESES-66109432',
    isoFailCode: 'PART',
    hoursToCutOff: 2.65,
    csdrDailyPenaltyEur: 1840,
    isMultiLegNetting: false,
    status: 'UNTRIAGED',
    instrumentType: 'EQUITY',
    csdVenue: 'EUROCLEAR_FR',
    availablePartialPct: 78,
    complexityScore: 3,
    rawSwiftPayload: `{1:F01PARBFRPPAXXX8844000772}{2:O5481350261114ZYXWVUTSAXXX88440007722611141350N}{4:
:16R:GENL
:20C::SEME//TRD-2026-88440
:23G:INST
:16R:STAT
:25D::SETT//PEND
:16R:REAS
:24B::PEND//PART
:70D::REAS//EUROCLEAR ESES PARTIAL HOLD: 78 PCT (EUR 14,352,000) OF LVMH MOET HENNESSY SHARES STAGED IN SAFE-ESES-66109432 AWAITING RECEIVING PARTY :22F::STCO//PART CONSENT FLAG FROM PARBFRPPXXX.
:16S:REAS
:16S:STAT
:16S:GENL
:16R:SETTRAN
:35B:ISIN FR0000121014
LVMH MOET HENNESSY VUI.
:36B::SETT//UNIT/26500,
:19A::SETT//EUR18400000,00
:97A::SAFE//SAFE-ESES-66109432
:95P::DEAG//PARBFRPPXXX
:98A::SETT//20261114
:16S:SETTRAN
-}`,
  },
  {
    id: 'exc-06',
    tradeRef: 'TRD-2026-88452',
    isin: 'CH0012005267',
    ticker: 'NOVN.SW',
    notionalCurrency: 'CHF',
    notionalAmount: 11200000,
    counterpartyBic: 'ZKBKCHZZ80A',
    safekeepingAccount: 'SAFE-SIX-11294850',
    isoFailCode: 'PREA',
    hoursToCutOff: 3.4,
    csdrDailyPenaltyEur: 1120,
    isMultiLegNetting: false,
    status: 'UNTRIAGED',
    instrumentType: 'EQUITY',
    csdVenue: 'SIX_SIS',
    availablePartialPct: 100,
    complexityScore: 2,
    rawSwiftPayload: `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:sese.024.001.11">
  <SctiesSttlmTxStsAdvc>
    <TxId><AcctOwnrTxId>TRD-2026-88452</AcctOwnrTxId></TxId>
    <SttlmSts>
      <Pdg>
        <Rsn>
          <Cd>PREA</Cd>
          <AddtlRsnInf>YOUR INSTRUCTION ON PRE-ADVICE HOLD AT ZKBKCHZZ80A (ACCT SAFE-SIX-11294850). CASH DISCREPANCY OF CHF 18.40 WITHIN T2S EUR 25 EQUIVALENT TOLERANCE WINDOW.</AddtlRsnInf>
        </Rsn>
      </Pdg>
    </SttlmSts>
    <TxDtls>
      <FinInstrmId><ISIN>CH0012005267</ISIN><Desc>NOVARTIS AG NAMEN-AKT. CHF 0.49</Desc></FinInstrmId>
      <SttlmAmt Ccy="CHF">11200000.00</SttlmAmt>
      <SfkpgAcct><Id>SAFE-SIX-11294850</Id></SfkpgAcct>
      <DlvrngSttlmPties><Dpstry><AnyBIC>ZKBKCHZZ80A</AnyBIC></Dpstry></DlvrngSttlmPties>
    </TxDtls>
  </SctiesSttlmTxStsAdvc>
</Document>`,
  },
];

export const CORRUPTED_SAMPLE_PAYLOAD = `{1:F01BARCGB22AXXX8849900112}{2:O5481522261114ZYXWVUTSAXXX}{4:
:16R:GENL
:20C::SEME//TRD-2026-88499-DRIFT
:23G:INST
:16R:STAT
:25D::SETT//PEND
:16R:REAS
:24B::PEND//NORE
:70E::SPRO//DRIFT_SCHEMA_ERR: MISSING SAFEKEEPING TAG. NARRATIVE INDICATES INSUFFICIENT CASH MONY CAP FOR ISIN FR0000131104 (BNP.PA) NOTIONAL EUR 22,500,000.00 ACCT SAFE-ECLR-99881122 COUNTERPARTY BARCGB22XXX MULTI-LEG POOL NET-7741 TRADER A.SMITH@BARCLAYS.COM
:16S:REAS
:16S:STAT
:16S:GENL
:16R:SETTRAN
:35B:ISIN FR0000131104
BNP PARIBAS S.A. ACT.A
:19A::SETT//EUR22500000,00
:97A::SAFE//NULL_CORRUPT
:95P::DEAG//BARCGB22XXX
:16S:SETTRAN
-}`;
