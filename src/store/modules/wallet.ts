import { Module, VuexModule, Mutation, Action, getModule } from 'vuex-module-decorators'
import store from '@/store'
import axios from 'axios'

// 建议用 type 或 interface 定义 balanceData 的结构
export interface BalanceData {
  AEUSDC?: number
  USDA?: number
  SUSDT?: number
  USDH?: number
  USDT?: number
  BTC?: number
  CEXSTX?: number
  USDC?: number
  DEFISTX?: number
  ZSTX?: number
  STSTX?: number
  ABTC?: number
  SBTC?: number
  SumSTX?: number
  SumUSD?: number
  SumBTC?: number
  DebtSTX?: number
  DebtBTC?: number
  CollateraUSDT?: number
  CollateraUSDC?: number
}

@Module({ dynamic: true, store, name: 'wallet' })
class Wallet extends VuexModule {
  public balanceData: BalanceData | null = null

  @Mutation
  private SET_BALANCE_DATA(data: BalanceData) {
    this.balanceData = data
  }

  @Action
  public async FetchBalanceData() {
    const res = await axios.get('/calc/sumdc')
    this.SET_BALANCE_DATA(res.data.data)
  }
}

export const WalletModule = getModule(Wallet)

