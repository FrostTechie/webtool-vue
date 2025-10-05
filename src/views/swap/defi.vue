<template>
  <div class="app-container">
    <h2>DEX 交易面板</h2>
    <!-- 新增价格计算表单 -->
    <el-form :model="priceForm" label-width="120px">
      <el-form-item label="STX数量">
        <el-input-number v-model="priceForm.stxAmount" :precision="2" :step="100"></el-input-number>
      </el-form-item>
      <el-form-item label="aeUSDC数量">
        <el-input-number v-model="priceForm.aeAmount" :precision="2" :step="100"></el-input-number>
      </el-form-item>
      <el-form-item label="上调比例(‰)">
        <el-input-number v-model="priceForm.up" :precision="3" :step="0.1"></el-input-number>
      </el-form-item>
      <el-form-item label="下调比例(‰)">
        <el-input-number v-model="priceForm.down" :precision="3" :step="0.1"></el-input-number>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="calculatePrices">计算价格</el-button>
      </el-form-item>
    </el-form>

    <!-- 结果显示 -->
    <el-card v-if="priceResult" class="result-card">
      <div slot="header">
        <span>计算结果</span>
      </div>
      <div>
        <p>STX数量: {{ priceResult.stxAmount }}</p>
        <p>aeUSDC数量: {{ priceResult.aeAmount }}</p>
        <p>卖出价格: {{ priceResult.sellPrice }}</p>
        <p>买入价格: {{ priceResult.buyPrice }}</p>
      </div>
    </el-card>

    <!-- 原有表格代码 -->
    <el-table :data="[xykForm1, xykForm2]" style="width: 100%" border stripe>
      <el-table-column prop="amount" label="金额">
        <template slot-scope="{row}">
          <el-select
            v-model="row.amount"
            filterable
            allow-create
            default-first-option
            size="small"
            style="width: 100%"
            :remote-method="handleAmountRemote"
            :loading="amountLoading">
            <el-option
              v-for="value in amountOptions"
              :key="value"
              :label="value"
              :value="value"
            />
            <el-option v-for="value in [1000, 2000, 3000]" :key="value" :label="value" :value="value" />
          </el-select>
        </template>
      </el-table-column>

      <el-table-column prop="dx" label="DX">
        <template slot-scope="{row}">
          <el-input v-model="row.dx" size="small" />
        </template>
      </el-table-column>

      <el-table-column prop="dy" label="DY">
        <template slot-scope="{row}">
          <el-input v-model="row.dy" size="small" />
        </template>
      </el-table-column>
      <!-- 表格的最小获取列 -->
      <!-- 修改最小获取列的模板 -->
      <el-table-column prop="mindy" label="最小获取">
        <template slot-scope="{row}">
          <el-input
            v-model="row.mindy"
            size="small"
            clearable
          />
        </template>
      </el-table-column>
      <el-table-column prop="fee" label="费率">
        <template slot-scope="{row}">
          <el-select
            v-model="row.fee"
            filterable
            allow-create
            default-first-option
            size="small"
            style="width: 100%"
            :remote-method="handleFeeRemote"
            :loading="feeLoading">
            <el-option
              v-for="value in feeOptions"
              :key="value"
              :label="value"
              :value="value"
            />
            <el-option v-for="value in [1.15, 2.11, 5.1]" :key="value" :label="value" :value="value" />
          </el-select>
        </template>
      </el-table-column>

      <el-table-column label="方向" width="80" align="center">
        <template slot-scope="{row, $index}">
          <el-tag :type="$index === 0 ? 'success' : 'warning'">
            {{ $index === 0 ? '卖出' : '买入' }}
          </el-tag>
        </template>
      </el-table-column>
<el-table-column label="获取dy/dx" width="120" align="center">
  <template slot-scope="{row, $index}">
    <el-button
      type="info"
      size="small"
      @click="$index === 0 ? handleGetDy(row) : handleGetDx(row)"
    >
      {{ $index === 0 ? '获取dy' : '获取dx' }}
    </el-button>
  </template>
</el-table-column>
      <el-table-column label="操作" width="120" align="center">
        <template slot-scope="{row, $index}">
          <el-button
            type="primary"
            size="small"
            @click="$index === 0 ? confirmAndTrade(row, 'sell') : confirmAndTrade(row, 'buy')"
          >
            {{ $index === 0 ? '卖出' : '买入' }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="平台" width="120" align="center">
        xyk
      </el-table-column>
    </el-table>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator'
import { xykAutoSell, xykAutoBuy, xykfetachdx, xykfetachdy } from '@/api/dex/alex'

@Component
export default class DEX extends Vue {
  xykForm1 = {
    amount: 3000,
    dx: 'SM1793C4R5PZ4NS4VQ4WMP7SKKYVH8JZEWSZ9HCCR.token-stx-v-1-2',
    dy: 'SP3Y2ZSH8P7D50B0VBTSX11S7XSG24M1VB9YFQA4K.token-aeusdc',
    su: 'sell',
    fee: '0.0081',
    mindy: '0'
  }

  xykForm2 = {
    amount: 2000,
    dx: 'SM1793C4R5PZ4NS4VQ4WMP7SKKYVH8JZEWSZ9HCCR.token-stx-v-1-2',
    dy: 'SP3Y2ZSH8P7D50B0VBTSX11S7XSG24M1VB9YFQA4K.token-aeusdc',
    su: 'buy',
    fee: '0.0081',
    mindy: '0'
  }

  priceForm = {
    stxAmount: 0,
    aeAmount: 0,
    up: 1,
    down: 1
  }

  priceResult: any = null

  async calculatePrices() {
    try {
      const { stxAmount, aeAmount, up, down } = this.priceForm
      const result = await this.fetchAndCalculatePrices(stxAmount, aeAmount, up, down)
      this.priceResult = {
        stxAmount: result.stxAmount?.toString() || 'N/A',
        aeAmount: result.aeAmount?.toString() || 'N/A',
        sellPrice: result.sellPrice || 'N/A',
        buyPrice: result.buyPrice || 'N/A'
      }
    } catch (error) {
      this.$message.error('计算价格失败: ' + error.message)
    }
  }

  async fetchAndCalculatePrices(stxamount: number, aeamount: number, up: number, down: number) {
    const stxamountStr = stxamount.toString()
    const aeamountStr = aeamount.toString()

    const fetchPrice = async (amount: string, dx: string, dy: string) => {
      const apiURL = `https://app.bitflow.finance/api/sdk/quote-for-route?tokenXId=${dx}&tokenYId=${dy}&amount=${amount}`

      for (let i = 0; i < 5; i++) {
        try {
          const response = await fetch(apiURL, { method: 'GET' })
          const route = await response.json()

          if (route?.BestRoute?.SwapData?.Parameters?.MinReceived) {
            const resultFloat = parseFloat(route.BestRoute.SwapData.Parameters.MinReceived)
            return resultFloat / 1000000
          }

          await new Promise(resolve => setTimeout(resolve, 2000))
        } catch (error) {
          console.error(`Error getting DeFi price (attempt ${i+1}/5)`, error)
        }
      }
      throw new Error('Failed to fetch price after maximum retries')
    }

    const [aeAmount, stxAmount] = await Promise.all([
      stxamount > 0 ? fetchPrice(stxamountStr, 'token-stx', 'token-aeusdc') : Promise.resolve(null),
      aeamount > 0 ? fetchPrice(aeamountStr, 'token-aeusdc', 'token-stx') : Promise.resolve(null)
    ])

    let sellPrice = ''
    let buyPrice = ''

    if (stxamount > 0 && aeamount > 0) {
      const cexSellPrice = aeamount / (stxamount + down/1000)
      const cexBuyPrice = (stxamount + up/1000) / aeamount
      sellPrice = cexSellPrice.toFixed(3)
      buyPrice = cexBuyPrice.toFixed(3)
    }

    return {
      stxAmount,
      aeAmount,
      sellPrice,
      buyPrice
    }
  }

  async handleGetDy(row: any) {
    try {
      const response = await xykfetachdy({
        amount: String(row.amount), // 将 amount 转换为字符串
        dx: row.dx,
        dy: row.dy,
        fee: row.fee
      })

      if (response && response.data) {
        let quote
        if (response.data.bestRoute?.quote) {
          quote = response.data.bestRoute.quote
        } else if (response.data.quote) {
          quote = response.data.quote
        }

        if (quote !== undefined) {
          this.$set(row, 'mindy', typeof quote === 'string' ? parseFloat(quote) : quote)
          this.$message.success('获取dy成功')
          this.$forceUpdate()
          return
        }
      }

      throw new Error('返回数据格式错误')
    } catch (error) {
      this.$message.error(`获取dy失败: ${error.message || '未知错误'}`)
      console.error('获取dy错误:', error)
    }
  }

  async handleGetDx(row: any) {
    try {
      const response = await xykfetachdx({
        amount: String(row.amount), // 将 amount 转换为字符串
        dx: row.dx,
        dy: row.dy,
        fee: row.fee
      })

      if (response && response.data) {
        let quote
        if (response.data.bestRoute?.quote) {
          quote = response.data.bestRoute.quote
        } else if (response.data.quote) {
          quote = response.data.quote
        }

        if (quote !== undefined) {
          this.$set(row, 'mindy', typeof quote === 'string' ? parseFloat(quote) : quote)
          this.$message.success('获取dx成功')
          this.$forceUpdate()
          return
        }
      }

      throw new Error('返回数据格式错误')
    } catch (error) {
      this.$message.error(`获取dx失败: ${error.message || '未知错误'}`)
      console.error('获取dx错误:', error)
    }
  }

  callXykAutoSell() {
    this.executeTrade(this.xykForm1, 'sell')
  }

  callXykAutoBuy() {
    this.executeTrade(this.xykForm2, 'buy')
  }

  private confirmAndTrade(row: any, type: string) {
    this.$confirm(`确定要${type === 'sell' ? '卖出' : '买入'}吗?`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      if (type === 'sell') {
        this.executeTrade(this.xykForm1, 'sell')
      } else {
        this.executeTrade(this.xykForm2, 'buy')
      }
    }).catch(() => {
      this.$message({
        type: 'info',
        message: '已取消操作'
      })
    })
  }

  private async executeTrade(params: any, type: string) {
    try {
      const tradeParams = {
        ...params,
        amount: String(params.amount), // 将 amount 转换为字符串
        quote: String(params.mindy) // 将 quote 转换为字符串
      }

      if (!tradeParams.quote) {
        throw new Error('请先获取最小获取数量')
      }

      const res = type === 'sell'
        ? await xykAutoSell(tradeParams)
        : await xykAutoBuy(tradeParams)

      console.log(`${type}交易响应:`, res)
      this.$message.success(`${type}交易提交成功`)
      // 强制更新视图
      this.$forceUpdate()
    } catch (error) {
      this.$message.error(`${type}交易失败: ${error.message}`)
    }
  }

}
</script>

<style scoped>
.app-container {
  padding: 20px;
}
.result-card {
  margin-top: 20px;
  width: 400px;
}
</style>
