<template>
  <div class="app-container">

    <!--    这个表格添加一行-->
    <el-card class="balance-card">
      <template slot-scope="scope">
        <el-switch
          v-model="autoRefresh"
          active-text="自动刷新余额"
          size="mini"
          inactive-text=""
          @change="setupAutoRefresh"
        />
        <el-button
          size="mini"
          style="margin-left: 10px;"
          @click="fetchSumData"
          :loading="isFetchingSumData"
        >刷新余额</el-button>
        <el-button
          @click="toggleOtherData"
          size="mini"
          style="margin-left: 10px;"
          :loading="isFetchingSumData"
        >{{ showOtherData ? '折叠详细' : '展开详细' }}</el-button>
        <span style="margin-left: 10px; font-size: 12px; color: #666;">{{ sumDataFetchTime }}</span>

        <!--          <span style="margin-left: 10px; font-size: 12px; color: #666;">{{ sumDataFetchTime }}</span>余额检查</span>-->
      </template>
    </el-card>
    <el-table
      :data="[sumTable]"
      style="width: 100%; margin-bottom: 20px;"
      border
      stripe
      :show-header="true"
    >
      <!-- 固定核心列 -->
      <el-table-column
        prop="sumStx"
        label="sumStx"
        align="center"
      />
      <el-table-column
        prop="sumUsd"
        label="sumUsd"
        align="center"
      />
      <el-table-column
        prop="sumBtc"
        label="sumBtc"
        align="center"
      />

      <!-- 动态扩展列 -->
      <el-table-column
        v-for="col in (showOtherData ? otherTableColumns : [])"
        :key="col.prop"
        :prop="col.prop"
        :label="col.label"
        align="center"
      >
        <template slot-scope="scope">
          {{ scope.row[col.prop] }}
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加转账功能区域 -->
    <el-card class="transfer-card" style="margin-bottom: 20px;">
      <div slot="header">
        <span>代币转账</span>
      </div>
      <el-form :model="transferForm" label-width="100px" inline>
        <el-form-item label="选择代币:">
          <el-select
            v-model="transferForm.token"
            placeholder="请选择代币"
            @change="onTokenChange"
            filterable
          >
            <el-option
              v-for="token in tokenOptions"
              :key="token.address"
              :label="token.name"
              :value="token.address"
            >
              <span style="float: left">{{ token.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ token.balance }}</span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="选择交易所:">
          <el-select
            v-model="transferForm.exchange"
            placeholder="请选择交易所"
            @change="onExchangeChange"
            filterable
          >
            <el-option
              v-for="(value, key) in exchangeOptions"
              :key="key"
              :label="key"
              :value="key"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="接收地址:">
          <el-input
            v-model="transferForm.recipient"
            placeholder="请输入接收地址"
            style="width: 200px;"
          />
        </el-form-item>

        <el-form-item label="Nonce:">
          <el-input
            v-model="transferForm.nonce"
            placeholder="请输入Nonce"
            style="width: 150px;"
          />
        </el-form-item>

        <el-form-item label="转账金额:">
          <el-input
            v-model="transferForm.amount"
            placeholder="请输入转账金额"
            style="width: 150px;"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleTransfer">执行转账</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    <!-- aeusdc -->
    <el-card class="aeusdc-card" style="margin-top: 20px;">
        <span>STX / AEUSDC</span>
    <el-table :data="[xykForm1, xykForm2]" style="width: 100%; margin-top: 20px" border stripe>
      <el-table-column prop="amount" label="金额">
        <template slot-scope="{row}">
          <el-select
            v-model="row.amount"
            filterable
            allow-create
            default-first-option
            size="mini"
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

      <el-table-column prop="dx" label="DX" v-if="false">
        <template slot-scope="{row}">
          <el-input v-model="row.dx" size="mini" />
        </template>
      </el-table-column>

      <el-table-column prop="dy" label="DY" v-if="false">
        <template slot-scope="{row}">
          <el-input v-model="row.dy" size="mini" />
        </template>
      </el-table-column>
      <!-- 表格的最小获取列 -->
      <!-- 修改最小获取列的模板 -->
      <el-table-column prop="mindy" label="最小获取">
        <template slot-scope="{row}">
          <el-input
            v-model="row.mindy"
            size="mini"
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
            size="mini"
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
            {{ $index === 0 ? 'sell' : 'buy' }}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 新增 TX 状态列（表头可点击） -->
      <el-table-column label="tx状态" width="120" align="center">
        <template slot="header">
          <span style="cursor: pointer; color: #409EFF;" @click="checkTxStatusHeader">
            tx状态
          </span>
        </template>
        <template slot-scope="{row}">
          <el-button type="text" @click="checkTxStatus(row)">
            {{ row.txStatus || 'N/A' }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="获取dy/dx" width="120" align="center">
        <template slot-scope="{row, $index}">
          <el-button
            type="info"
            size="mini"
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
            size="mini"
            @click="$index === 0 ? confirmAndTrade(row, 'sell') : confirmAndTrade(row, 'buy')"
          >
            {{ $index === 0 ? 'STX=>USDC' : 'USDC=>STX' }}
          </el-button>
        </template>
      </el-table-column>
      <!-- 新增利润列 -->
      <el-table-column prop="profit" label="利润" width="120" align="center">
        <template slot-scope="{row}">
          <el-select
            v-model="row.profit"
            filterable
            allow-create
            default-first-option
            size="mini"
            style="width: 100%">
            <el-option
              v-for="value in [1, 2, 3, 4]"
              :key="value"
              :label="value"
              :value="value"
            />
          </el-select>
        </template>
      </el-table-column>

      <!-- 新增CEX挂单列 -->
      <el-table-column label="CEX挂单" width="120" align="center">
        <template slot-scope="{row, $index}">
          <el-button
            type="warning"
            size="mini"
            @click="handleCreateCexOrder(row, $index)"
          >
            {{ $index === 0 ? 'USDC=>STX' : 'STX=>USDC' }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="平台" width="120" align="center">
        xyk
      </el-table-column>

    </el-table>
    </el-card>
    <!-- Zest功能区域 -->
    <el-card class="zest-card" style="margin-top: 20px;">
      <span>Zest</span>
      <el-form :model="zestForm" label-width="100px" inline>
        <el-form-item label="操作类型:">
          <el-select
            v-model="zestForm.action"
            placeholder="请选择操作类型"
            style="width: 150px;"
          >
            <el-option label="Supply" value="supply" />
            <el-option label="Withdraw" value="withdraw" />
            <el-option label="Borrow" value="borrow" />
            <el-option label="Repay" value="repay" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额:">
          <el-input
            v-model="zestForm.amount"
            placeholder="请输入金额"
            style="width: 150px;"
          />
        </el-form-item>
        <el-form-item label="Nonce:">
          <el-input
            v-model="zestForm.nonce"
            placeholder="请输入Nonce"
            style="width: 150px;"
          />
        </el-form-item>
        <el-form-item label="手续费:">
          <el-input
            v-model="zestForm.fee"
            placeholder="请输入手续费"
            style="width: 150px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleZestAction">执行操作</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator'
import { xykAutoSell, xykAutoBuy, xykfetachdx, xykfetachdy, calcsumdc, createCexOrder,checkTxStatusApi } from '@/api/dex/alex'
import { zestSupply, zestWithdraw, zestBorrow, zestRepay } from '@/api/swap/zest'

// btc保留8位，其他保留1位
function formatValue(key: string, val: any) {
  const num = Number(val)
  if (isNaN(num)) return val
  if (key.toLowerCase().includes('btc')) {
    return num.toFixed(8)
  }
  return num.toFixed(1)
}

@Component
export default class DEX extends Vue {
  // 添加sumtable相关数据
  balanceData: any = null
  autoRefresh = false
  intervalId: any = null
  sumDataFetchTime: string = ''
  isFetchingSumData: boolean = false
  private sumTableData: any = null
  private otherTableData: any = null
  private otherTableColumnsData: any = null
  private readonly refreshInterval: number = 6000
  private readonly initialLoadTimeout: number = 5000
  fetchError: string | null = null
  showOtherData: boolean = false

  // 添加转账功能相关数据
  private transferForm: any = {
    token: '',
    exchange: '',
    recipient: '',
    nonce: '',
    amount: ''
  }

  // 代币选项，从余额数据中提取
  get tokenOptions() {
    const tokens: Array<{name: string, address: string, balance: any}> = []

    // 添加手动指定的代币选项
    tokens.push(
      { name: 'stx', address: 'stx.1000', balance: '1000' },
      { name: 'alex', address: 'alex.10000', balance: '10000' }
    )
    if (!this.balanceData) return tokens

    Object.keys(this.balanceData).forEach(key => {
      // 修改条件，不仅包括包含token的字段，也包括其他可能的代币字段 && this.balanceData[key] > 0
      if (key.includes('token') || key.includes('Token') ||
        (typeof this.balanceData[key] === 'number') ||
        (typeof this.balanceData[key] === 'string' && !isNaN(parseFloat(this.balanceData[key])) && parseFloat(this.balanceData[key]) > 0)) {
        // 排除sum开头的字段（这些是汇总数据）
        if (!key.startsWith('sum')) {
          tokens.push({
            name: key,
            address: key,
            balance: this.balanceData[key]
          })
        }
      }
    })
    return tokens
  }

  // 交易所选项，示例数据
  private exchangeOptions: any = {
    'Geta': 'Geta.SP3KBWF7P7FBDPCJGKT749WSXTTDTQN3Y2WSQZ58W.',
    '币安STX': '交易所B.SP2TA4FGB43WVAS8MVS6YCWTSN2BZNQ1ASGEAKSDD.100398196',
    '交易所C': '交易所C.SP3Y2ZSH8P7D50B0VBTSX11S7XSG24M1VB9YFQA4K.87654321'
  }

  // 删除余额查询相关数据

  xykForm1 = {
    amount: 3000,
    dx: 'SM1793C4R5PZ4NS4VQ4WMP7SKKYVH8JZEWSZ9HCCR.token-stx-v-1-2',
    dy: 'SP3Y2ZSH8P7D50B0VBTSX11S7XSG24M1VB9YFQA4K.token-aeusdc',
    su: 'sell',
    fee: '0.1211',
    mindy: '0',
    profit: 1,
    txId: '',
    txStatus: ''
  }

  xykForm2 = {
    amount: 2000,
    dx: 'SM1793C4R5PZ4NS4VQ4WMP7SKKYVH8JZEWSZ9HCCR.token-stx-v-1-2',
    dy: 'SP3Y2ZSH8P7D50B0VBTSX11S7XSG24M1VB9YFQA4K.token-aeusdc',
    su: 'buy',
    fee: '0.1211',
    mindy: '0',
    profit: 1,
    txId: '',
    txStatus: ''
  }

  priceForm = {
    stxAmount: 0,
    aeAmount: 0,
    up: 1,
    down: 1
  }

  priceResult: any = null

  // 添加sumtable的计算属性
  get sumTable() {
    // 合并核心数据和扩展数据
    const coreData = this.sumTableData || {
      sumStx: '加载中...',
      sumUsd: '加载中...',
      sumBtc: '加载中...'
    }
    // 合并扩展字段到核心数据中
    return {
      ...coreData,
      ...(this.showOtherData ? this.otherTableData[0] || {} : {})
    }
  }

  get otherTableColumns() {
    return this.otherTableColumnsData || []
  }

  get otherTable() {
    return this.otherTableData || []
  }

  // 添加生命周期钩子
  async mounted() {
    await this.fetchInitialDataWithTimeout()
    this.setupAutoRefresh()
  }

  beforeDestroy() {
    clearInterval(this.intervalId)
  }

  // 添加sumtable相关方法
  setupAutoRefresh() {
    this.$watch('autoRefresh', (newValue: boolean) => {
      clearInterval(this.intervalId)
      this.intervalId = null

      if (newValue) {
        this.intervalId = setInterval(() => {
          this.fetchSumData()
        }, this.refreshInterval)
      }
    }, { immediate: true })
  }

  async fetchInitialDataWithTimeout() {
    try {
      await Promise.race([
        this.fetchInitialData(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Initial data fetch timeout')), this.initialLoadTimeout)
        )
      ])
    } catch (error) {
      console.error('Failed to fetch initial data within timeout:', error.message)
      this.fetchError = error.message
    }
  }

  async fetchInitialData() {
    try {
      await this.fetchSumData()
      this.fetchError = null
    } catch (error) {
      this.fetchError = error.message
    }
  }

  async fetchSumData() {
    if (this.isFetchingSumData) return
    this.isFetchingSumData = true
    const startTime = Date.now()
    try {
      const res = await calcsumdc({})
      this.balanceData = res.data || res
      this.sumTableData = {
        sumStx: this.balanceData ? formatValue('sumStx', this.balanceData.sumStx) : '加载中...',
        sumUsd: this.balanceData ? formatValue('sumUsd', this.balanceData.sumUsd) : '加载中...',
        sumBtc: this.balanceData ? formatValue('sumBtc', this.balanceData.sumBtc) : '加载中...'
      }
      const { sumStx, sumUsd, sumBtc, ...rest } = this.balanceData
      this.otherTableColumnsData = Object.keys(rest).map(key => ({
        prop: key,
        label: key
      }))
      const row: any = {}
      Object.keys(rest).forEach(key => {
        row[key] = formatValue(key, rest[key])
      })
      this.otherTableData = [row]
      const endTime = Date.now()
      this.sumDataFetchTime = `总额数据刷新花费: ${endTime - startTime}ms`
      this.fetchError = null
    } catch (error) {
      const endTime = Date.now()
      this.sumDataFetchTime = `总额数据刷新失败: ${endTime - startTime}ms`
      if (error.msg) {
        this.balanceData = { 错误: error.msg }
        this.fetchError = error.msg
      } else if (error.response?.data?.msg) {
        this.balanceData = { 错误: error.response.data.msg }
        this.fetchError = error.response.data.msg
      } else {
        this.balanceData = { 错误: '数据加载失败' }
        this.fetchError = '数据加载失败'
      }
    } finally {
      this.isFetchingSumData = false
    }
  }

  toggleOtherData() {
    this.showOtherData = !this.showOtherData
    this.$nextTick(() => {
      // Element UI表格会自动处理布局更新
    })
  }

  // 代币选择变化时的处理函数
  onTokenChange(tokenAddress: string) {
    // 自动填写该代币的余额到转账金额
    if (this.balanceData && this.balanceData[tokenAddress]) {
      this.transferForm.amount = this.balanceData[tokenAddress];
      this.$message.info(`已选择代币 ${tokenAddress}，自动填充余额: ${this.balanceData[tokenAddress]}`)
      return;
    }

    // 特殊处理手动添加的代币选项
    if (tokenAddress === 'stx.1000' && this.balanceData && this.balanceData['stx']) {
      this.transferForm.amount = this.balanceData['stx'];
      this.$message.info(`已选择代币 STX，自动填充余额: ${this.balanceData['stx']}`)
      return;
    }

    if (tokenAddress === 'alex.10000' && this.balanceData && this.balanceData['alex']) {
      this.transferForm.amount = this.balanceData['alex'];
      this.$message.info(`已选择代币 ALEX，自动填充余额: ${this.balanceData['alex']}`)
      return;
    }

    // 处理实际的stx和alex代币余额显示
    if (tokenAddress === 'stx' && this.balanceData && this.balanceData['stx']) {
      this.transferForm.amount = this.balanceData['stx'];
      this.$message.info(`已选择代币 STX，自动填充余额: ${this.balanceData['stx']}`)
      return;
    }

    if (tokenAddress === 'alex' && this.balanceData && this.balanceData['alex']) {
      this.transferForm.amount = this.balanceData['alex'];
      this.$message.info(`已选择代币 ALEX，自动填充余额: ${this.balanceData['alex']}`)
      return;
    }

    this.$message.warning('未找到该代币的余额信息')
  }

  // 交易所选择变化时的处理函数
  onExchangeChange(exchangeKey: string) {
    const exchangeInfo = this.exchangeOptions[exchangeKey]
    if (exchangeInfo) {
      // 解析交易所信息，格式为: 名称.地址.nonce
      const parts = exchangeInfo.split('.')
      if (parts.length === 3) {
        this.transferForm.recipient = parts[1]
        this.transferForm.nonce = parts[2]
      }
    }
  }

  // 处理转账操作
  handleTransfer() {
    if (!this.transferForm.token) {
      this.$message.warning('请选择代币')
      return
    }
    if (!this.transferForm.exchange) {
      this.$message.warning('请选择交易所')
      return
    }
    if (!this.transferForm.recipient) {
      this.$message.warning('请输入接收地址')
      return
    }
    if (!this.transferForm.nonce) {
      this.$message.warning('请输入Nonce')
      return
    }
    if (!this.transferForm.amount) {
      this.$message.warning('请输入转账金额')
      return
    }

    // 这里应该调用实际的转账API
    this.$message.success(`转账请求已提交: ${this.transferForm.amount} ${this.transferForm.token} 到 ${this.transferForm.recipient}`)
    console.log('转账信息:', this.transferForm)

    // 示例POST请求
    // this.$http.post('/api/transfer', this.transferForm)
    //   .then(response => {
    //     this.$message.success('转账成功')
    //   })
    //   .catch(error => {
    //     this.$message.error('转账失败: ' + error.message)
    //   })
  }

  // 删除余额查询方法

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
    // 点击获取dy时，清空该行 tx 状态和 txid 的显示值
    this.$set(row, 'txStatus', '')
    this.$set(row, 'txId', '')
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
    // 点击获取dx时，清空该行 tx 状态和 txid 的显示值
    this.$set(row, 'txStatus', '')
    this.$set(row, 'txId', '')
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
      // 直接使用当前行参数进行交易
      this.executeTrade(row, type)
    }).catch(() => {
      this.$message({
        type: 'info',
        message: '已取消操作'
      })
    })
  }

  private async executeTrade(row: any, type: string) {
    try {
      this.$set(row, 'txStatus', '提交中...')
      const payload = {
        amount: String(row.amount),
        dx: row.dx,
        dy: row.dy,
        su: type,
        fee: row.fee,
        quote: String(row.mindy)
      }
      if (!payload.quote) {
        throw new Error('请先获取最小获取数量')
      }

      const res = type === 'sell'
        ? await xykAutoSell(payload)
        : await xykAutoBuy(payload)

      const data = (res && (res.data || res)) || {}
      // 新规则：status 非空即视为提交成功
      const status = data.status ?? (data.data && data.data.status)
      const txid = data.txid ?? data.txId ?? data.tx_hash ?? data.txHash ?? (data.data && (data.data.txid || data.data.txId))

      if (status !== undefined && status !== null && String(status) !== '') {
        this.$set(row, 'txStatus', String(status))
        if (txid) {
          this.$set(row, 'txId', String(txid))
        } else {
          this.$message.warning('后端未返回txid，无法手动查询状态')
        }
        this.$message.success(`${type}交易提交成功`)
        this.$forceUpdate()
        return
      }

      // 兼容老返回：如果没拿到 status，则按旧逻辑兜底
      if (txid) {
        this.$set(row, 'txId', String(txid))
      }
      this.$set(row, 'txStatus', status || 'submitted')
      this.$message.success(`${type}交易提交成功`)
      this.$forceUpdate()
    } catch (error) {
      // 兜底解析错误体
      const maybe =
        (error && (error.response?.data || error.data)) ||
        (() => {
          try {
            const txt = (error && error.request && error.request.responseText) || ''
            return txt ? JSON.parse(txt) : null
          } catch (_) { return null }
        })()

      const status = maybe && (maybe.status || (maybe.data && maybe.data.status))
      const txid = maybe && (maybe.txid || maybe.txId || (maybe.data && (maybe.data.txid || maybe.data.txId)))

      if (status !== undefined && status !== null && String(status) !== '') {
        this.$set(row, 'txStatus', String(status))
        if (txid) {
          this.$set(row, 'txId', String(txid))
        } else {
          this.$message.warning('后端未返回txid，无法手动查询状态')
        }
        this.$message.success(`${type}交易提交成功`)
        this.$forceUpdate()
        return
      }

      this.$set(row, 'txStatus', '提交失败')
      this.$message.error(`${type}交易失败: ${error.message || error}`)
    }
  }

  async checkTxStatus(row: any) {
    const txid = row.txId
    if (!txid) {
      this.$message.warning('txid不能为空')
      return
    }
    try {
      const res = await checkTxStatusApi(String(txid))
      const data = (res && (res.data || res)) || {}
      const status = data.status || (data.data && data.data.status) || 'pending'
      // 若后端回传了 txid，一并回填，保证后续可查询
      if (data.txid || (data.data && data.txid)) {
        this.$set(row, 'txId', String(data.txid || data.data.txid))
      }
      this.$set(row, 'txStatus', status)
    } catch (e) {
      this.$message.error(`查询交易状态失败: ${e.message || e}`)
    }
  }

  async checkTxStatusHeader() {
    const rows = [this.xykForm1, this.xykForm2]
    const hasAnyTxId = rows.some(r => !!r.txId)
    if (!hasAnyTxId) {
      this.$message.warning('没有可查询的txid')
      return
    }
    for (const r of rows) {
      if (r.txId) {
        await this.checkTxStatus(r)
      }
    }
  }

  // 修改 handleCreateCexOrder 方法
  async handleCreateCexOrder(row: any, index: number) {
    try {
      // 添加二次确认对话框
      await this.$confirm(`确定要创建CEX挂单吗？`, '确认操作', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      });

      // 创建单独的变量来存储每行的利润值
      const upValue = Number(this.xykForm1.profit)    // 始终使用第一行的利润值作为 up
      const downValue = Number(this.xykForm2.profit)  // 始终使用第二行的利润值作为 down

      const params = {
        stxamount: Number(row.amount),
        aeamount: Number(row.mindy),
        up: upValue,    // 使用第一行的利润值
        down: downValue,  // 使用第二行的利润值
        trun: 1-index // 0:stx=>usdc, 1:usdc=>stx
      }

      const response = await createCexOrder(params)
      if (response.data) {
        this.$message.success('挂单成功')
      } else {
        throw new Error('挂单失败')
      }
    } catch (error) {
      // 区分用户取消操作和实际错误
      if (error === 'cancel' || (error as any).toString() === 'cancel') {
        this.$message({
          type: 'info',
          message: '已取消操作'
        });
      } else {
        this.$message.error(`挂单失败: ${error.message}`)
      }
    }
  }

  // 添加 Zest 相关数据
  private zestForm = {
    action: '',
    amount: '',
    nonce: '',
    fee: '0.1',
    coin: 'sbtc' // 默认代币
  }

  // 处理 Zest 操作
  async handleZestAction() {
    try {
      if (!this.zestForm.action) {
        this.$message.warning('请选择操作类型')
        return
      }

      if (!this.zestForm.amount) {
        this.$message.warning('请输入金额')
        return
      }

      const params = {
        amount: this.zestForm.amount,
        nonce: this.zestForm.nonce,
        fee: this.zestForm.fee,
        coin: this.zestForm.coin,
        account: this.balanceData // 从余额数据中获取账户信息
      }

      let response
      switch (this.zestForm.action) {
        case 'supply':
          response = await zestSupply(params)
          break
        case 'withdraw':
          response = await zestWithdraw(params)
          break
        case 'borrow':
          response = await zestBorrow(params)
          break
        case 'repay':
          response = await zestRepay(params)
          break
        default:
          throw new Error('未知的操作类型')
      }

      if (response.data) {
        this.$message.success(`${this.zestForm.action} 操作成功`)
        if (response.data.txId) {
          this.$message.info(`交易ID: ${response.data.txId}`)
        }
        // 刷新余额数据
        await this.fetchSumData()
      }
    } catch (error) {
      this.$message.error(`操作失败: ${error.message || '未知错误'}`)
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
.transfer-card {
  width: 100%;
}
</style>
