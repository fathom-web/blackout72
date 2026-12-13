import type { Home } from "./engine";

// All energies here are usable Wh. A plugged-in device draws its load first.
// Only surplus charging power increases the energy in the phone.
export function phoneEnergy(
  h: Home,
  hour: number,
  runtime: number,
  grid: boolean,
  before: boolean,
) {
  const watts = h.phoneWatts,
    capacity = 15,
    charge = 2;
  const initial = (h.phone * capacity) / 100;
  const end = h.restore || Infinity;
  const elapsed = Math.max(0, Math.min(hour, end) - runtime);
  const wait = h.plugNow ? 0 : Math.max(0, (initial - 0.2 * capacity) / watts);
  const onBank = initial - wait * watts;
  const chargingTime = Math.min(
    h.bank / (watts + charge),
    (capacity - onBank) / charge,
  );
  const supportTime =
    Math.max(0, h.bank - chargingTime * (watts + charge)) / watts;
  const startBank = runtime + wait;
  const endBank = startBank + chargingTime + supportTime;
  const emptyPhone = runtime + (initial + h.bank) / watts;
  const connectedTime = Math.max(0, elapsed - wait);
  const transfer = Math.min(connectedTime, chargingTime) * charge;
  const taken = h.noMobile
    ? 0
    : Math.min(h.bank, connectedTime * watts + transfer);
  const bank = Math.max(0, h.bank - taken);
  const residual = Math.max(0, initial + taken - elapsed * watts);
  const energy = h.noMobile
    ? 0
    : Math.min(capacity, residual + Math.max(0, hour - end) * charge);
  const phone =
    energy < 1e-8 ? 0 : Math.round(((energy * 100) / capacity) * 1e8) / 1e8;
  const bankLinked =
    !h.noMobile && !grid && hour >= startBank && hour < endBank && h.bank > 0;
  const charging =
    !h.noMobile && phone < 100 && (bankLinked || (grid && !before));
  const supply = h.noMobile
    ? "Geen toestel"
    : before
      ? "Voor de uitval"
      : grid
        ? "Netstroom"
        : hour < runtime
          ? "Thuisaccu"
          : bankLinked
            ? "Powerbank"
            : phone
              ? "Eigen accu"
              : "Accu leeg";
  const lowPhone = h.bank
    ? endBank + Math.max(0, (onBank + chargingTime * charge - 3) / watts)
    : runtime + Math.max(0, (initial - 3) / watts);
  const percent = phone > 0 ? Math.max(1, Math.floor(phone)) : 0;
  return {
    bank: bank < 1e-8 ? 0 : bank,
    phone,
    percent,
    supply,
    charging,
    bankLinked,
    startBank: h.bank && !h.noMobile && startBank < end ? startBank : Infinity,
    endBank: h.bank && !h.noMobile && endBank <= end ? endBank : Infinity,
    emptyPhone: !h.noMobile && emptyPhone <= end ? emptyPhone : Infinity,
    lowPhone:
      !h.noMobile && lowPhone < end && lowPhone < emptyPhone
        ? lowPhone
        : Infinity,
  };
}
