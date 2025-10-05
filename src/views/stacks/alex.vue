<template>
  <div class="app-container">
    <!-- 日志显示区域（已移到最上面） -->
    <h2 style="margin-top:40px;">实时交易日志</h2>
    <div class="info-bar" style="margin-bottom: 10px;">
      <small>日志推送地址：http://192.168.31.100:11000/logs</small>
      <span>当前连接数: {{ logConnectionCount }}</span>
      <span>心跳检测次数: {{ logHeartbeatCount }}</span>
      <span>
        每页显示条数:
        <el-select v-model="logPageSize" size="mini" style="width:80px;">
          <el-option v-for="size in [5,10,15,100]" :key="size" :label="size" :value="size"/>
        </el-select>
      </span>
    </div>
    <div class="log-container">
      <div
        v-for="(log, idx) in paginatedLogs"
        :key="log._uid"
        class="log-item"
        :class="{'connection-log': log.type === 'connection'}"
      >
        <span class="timestamp">{{ log.timestamp }}</span>
        <span class="log-content" :class="log.type">
          <template v-if="log.type === 'trade'">
            {{ log.message }}｜
            <span
              class="txid"
              :class="log.expanded ? 'full' : 'short'"
              @click="toggleLogTxid(idx)"
              style="user-select:text;"
            >
              {{ log.expanded ? log.fullTxid : log.txidShort }}
              <span v-if="!log.expanded"> (点击查看完整ID)</span>
            </span>
          </template>
          <template v-else>
            {{ log.message }}
          </template>
        </span>
      </div>
    </div>

    <el-table
      :data="[sumTable]"
      style="width: 100%; margin-bottom: 20px;"
      border
      stripe
      :show-header="true"
    >
      <!-- 操作列：始终显示在最前面 -->
      <el-table-column
        label="操作"
        width="350"
        align="center"
      >
        <template slot-scope="scope">
          <el-switch
            v-model="autoRefresh"
            active-text="自动刷新"
            inactive-text=""
            @change="setupAutoRefresh"
          />
          <i
            class="el-icon-refresh el-icon-medium"
            style="cursor: pointer; margin-left: 5px;"
            @click="fetchSumData"
            :class="{ 'is-disabled': isFetchingSumData }"
          />
          <el-button
            @click="toggleOtherData"
            size="small"
            style="margin-left: 10px;"
            :loading="isFetchingSumData"
          >{{ showOtherData ? '隐藏扩展' : '显示扩展' }}</el-button>
          <br>
          <span>{{ sumDataFetchTime }}</span>
        </template>
      </el-table-column>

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

    <el-table
      :data="[abtcTable]"
      style="width: 100%; margin-bottom: 20px;"
      border
      stripe
      :show-header="true"
    >
      <el-table-column label="操作" width="350" align="center">
        <template slot-scope="scope">
          <el-switch
            v-model="autoRefresh2"
            active-text="自动刷新"
            @change="setupAutoRefresh2"
          />
          <i
            class="el-icon-refresh el-icon-medium"
            style="cursor: pointer; margin-left: 5px;"
            @click="fetchAbtcData"
            :class="{ 'is-disabled': isFetchingAbtcData }"
          />
          <br>
          <span>{{ abtcDataFetchTime }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="Abtc"
        label="Abtc"
        align="center"
      >
        <template slot-scope="scope">
          {{ scope.row.Abtc }}
        </template>
      </el-table-column>
      <el-table-column
        prop="Bbtc"
        label="Bbtc"
        align="center"
      >
        <template slot-scope="scope">
          {{ scope.row.Bbtc }}
        </template>
      </el-table-column>
      <el-table-column
        prop="AbtcBtcDiff"
        label="AbtcBtcDiff"
        align="center"
      >
        <template slot-scope="scope">
          {{ scope.row.AbtcBtcDiff }}
        </template>
      </el-table-column>
    </el-table>

    <el-table
      :data="[dtdhTable]"
      style="width: 100%; margin-bottom: 20px;"
      border
      stripe
      :show-header="true"
    >
      <el-table-column label="操作" width="350" align="center">
        <template slot-scope="scope">
          <el-switch
            v-model="autoRefresh3"
            active-text="自动刷新"
            @change="setupAutoRefresh3"
          />
          <i
            class="el-icon-refresh el-icon-medium"
            style="cursor: pointer; margin-left: 5px;"
            @click="fetchDtdhData"
            :class="{ 'is-disabled': isFetchingDtdhData }"
          />
          <el-button type="primary" size="small" @click="fetchDtdhData">
            刷新DTDH数据
          </el-button>
          <br>
          <span>{{ dtdhDataFetchTime }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="Dtdh"
        label="Dtdh"
        align="center"
      >
        <template slot-scope="scope">
          {{ scope.row.Dtdh }}
        </template>
      </el-table-column>
      <el-table-column
        prop="Hdtd"
        label="Hdtd"
        align="center"
      >
        <template slot-scope="scope">
          {{ scope.row.Hdtd }}
        </template>
      </el-table-column>
      <el-table-column
        prop="DtdhHdtdDiff"
        label="DtdhHdtdDiff"
        align="center"
      >
        <template slot-scope="scope">
          {{ scope.row.DtdhHdtdDiff }}
        </template>
      </el-table-column>
    </el-table>

    <h2>XYK Auto Sell</h2>
    <el-table :data="[xykForm1, xykForm2]" style="width: 100%" border stripe>
      <el-table-column label="金额">
        <template slot-scope="{row}">
          <el-select v-model="row.amount" placeholder="请选择" size="small" style="width: 100%">
            <el-option v-for="value in [1000, 2000, 3000]" :key="value" :label="value" :value="value" />
          </el-select>
        </template>
      </el-table-column>

      <el-table-column label="DX">
        <template slot-scope="{row}">
          <el-input v-model="row.dx" size="small" />
        </template>
      </el-table-column>

      <el-table-column label="DY">
        <template slot-scope="{row}">
          <el-input v-model="row.dy" size="small" />
        </template>
      </el-table-column>

      <el-table-column label="费率">
        <template slot-scope="{row}">
          <el-select v-model="row.fee" placeholder="请选择" size="small" style="width: 100%">
            <el-option v-for="value in [1.15, 2.11, 5.1]" :key="value" :label="value" :value="value" />
          </el-select>
        </template>
      </el-table-column>

      <el-table-column label="方向" width="80" align="center">
        <template slot-scope="{row, $index}">
          <el-tag :type="$index === 0 ? 'success' : 'warning'">
            {{ $index === 0 ? 'S' : 'B' }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="120" align="center">
        <template slot-scope="{row, $index}">
          <el-button type="primary" size="small" @click="$index === 0 ? callXykAutoSell() : callXykAutoBuy()">
            {{ $index === 0 ? '卖出' : '买入' }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-alert
      v-if="fetchError"
      :title="fetchError"
      type="error"
      show-icon
    />
  </div>
</template>

<script lang="ts">
// filepath: /Users/andy/Desktop/StxTool/gin-web-vue/src/views/stacks/alex.vue
import { Component, Vue } from 'vue-property-decorator'
import { calcsumdc, getAbtBtcDiff, xykAutoSell, getDtdhdiff } from '@/api/dex/alex'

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
export default class extends Vue {
  balanceData: any = null
  abtcData: any = null
  dtdhData: any = null
  autoRefresh = false
  autoRefresh2 = false
  autoRefresh3 = false
  intervalId: any = null
  intervalId2: any = null
  intervalId3: any = null
  sumDataFetchTime: string = ''
  abtcDataFetchTime: string = ''
  dtdhDataFetchTime: string = ''
  isFetchingSumData: boolean = false
  isFetchingAbtcData: boolean = false
  isFetchingDtdhData: boolean = false
  private sumTableData: any = null
  private abtcTableData: any = null
  private dtdhTableData: any = null  // 新增DTDH表格数据属性
  private otherTableData: any = null
  private otherTableColumnsData: any = null
  private readonly refreshInterval: number = 6000
  private readonly initialLoadTimeout: number = 5000
  fetchError: string | null = null
  showOtherData: boolean = false

  xykForm1 = {
    amount: 3000,
    dx: 'SM1793C4R5PZ4NS4VQ4WMP7SKKYVH8JZEWSZ9HCCR.token-stx-v-1-2',
    dy: 'SP3Y2ZSH8P7D50B0VBTSX11S7XSG24M1VB9YFQA4K.token-aeusdc',
    su: 's',
    fee: '0.124251'
  }

  xykForm2 = {
    amount: 3000,
    dx: 'SM1793C4R5PZ4NS4VQ4WMP7SKKYVH8JZEWSZ9HCCR.token-stx-v-1-2',
    dy: 'SP3Y2ZSH8P7D50B0VBTSX11S7XSG24M1VB9YFQA4K.token-aeusdc',
    su: 's',
    fee: '0.124251'
  }

  // 日志相关数据
  logs: Array<any> = []
  logConnectionCount: number = 0
  logHeartbeatCount: number = 0
  logPageSize: number = 10
  logEventSource: EventSource | null = null
  logIntervalId: any = null

  // 补充 tradeDx 和 tradeDy 属性
  tradeDx: number = 3000
  tradeDy: string = ''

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

  get abtcTable() {
    return this.abtcTableData || {
      Abtc: '加载中...',
      Bbtc: '加载中...',
      AbtcBtcDiff: '加载中...'
    }
  }

  get dtdhTable() {
    return this.dtdhTableData || {
      Dtdh: '加载中...',
      Hdtd: '加载中...',
      DtdhHdtdDiff: '加载中...'
    }
  }

  get otherTableColumns() {
    return this.otherTableColumnsData || []
  }

  get otherTable() {
    return this.otherTableData || []
  }

  get paginatedLogs() {
    return this.logs.slice(0, this.logPageSize)
  }

  async mounted() {
    await this.fetchInitialDataWithTimeout()
    this.setupAutoRefresh()
    this.setupAutoRefresh2()
    this.initLogSSE()
  }

  beforeDestroy() {
    clearInterval(this.intervalId)
    clearInterval(this.intervalId2)
    if (this.logEventSource) {
      this.logEventSource.close()
    }
    clearInterval(this.logIntervalId)
  }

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

  setupAutoRefresh2() {
    this.$watch('autoRefresh2', (newValue: boolean) => {
      clearInterval(this.intervalId2)
      this.intervalId2 = null

      if (newValue) {
        this.intervalId2 = setInterval(() => {
          this.fetchAbtcData()
        }, this.refreshInterval)
      }
    }, { immediate: true })
  }

  setupAutoRefresh3() {
    this.$watch('autoRefresh3', (newValue: boolean) => {
      clearInterval(this.intervalId3)
      this.intervalId3 = null

      if (newValue) {
        this.intervalId3 = setInterval(() => {
          this.fetchDtdhData()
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
      await Promise.all([
        this.fetchSumData(),
        this.fetchAbtcData(),
        this.fetchDtdhData()  // 新增DTDH数据初始化加载
      ])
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

  async fetchAbtcData() {
    if (this.isFetchingAbtcData) return
    this.isFetchingAbtcData = true
    const startTime = Date.now()
    try {
      const res = await getAbtBtcDiff({})
      this.abtcData = res.data || res
      this.abtcTableData = {
        Abtc: this.abtcData ? formatValue('Abtc', this.abtcData.Abtc) : '加载中...',
        Bbtc: this.abtcData ? formatValue('Bbtc', this.abtcData.Bbtc) : '加载中...',
        AbtcBtcDiff: this.abtcData ? formatValue('AbtcBtcDiff', this.abtcData.AbtcBtcDiff) : '加载中...'
      }
      const endTime = Date.now()
      this.abtcDataFetchTime = `ABTC数据刷新花费: ${endTime - startTime}ms`
      this.fetchError = null
    } catch (error) {
      const endTime = Date.now()
      this.abtcDataFetchTime = `ABTC数据刷新失败: ${endTime - startTime}ms`
      if (error.msg) {
        this.abtcData = { Msg: error.msg }
        this.fetchError = error.msg
      } else if (error.response?.data?.msg) {
        this.abtcData = { Msg: error.response.data.msg }
        this.fetchError = error.response.data.msg
      } else {
        this.abtcData = { Msg: '数据加载失败' }
        this.fetchError = '数据加载失败'
      }
    } finally {
      this.isFetchingAbtcData = false
    }
  }

  async fetchDtdhData() {
    if (this.isFetchingDtdhData) return
    this.isFetchingDtdhData = true
    const startTime = Date.now()
    try {
      const res = await getDtdhdiff({})
      this.dtdhData = res.data || res
      this.dtdhTableData = {
        Dtdh: this.dtdhData ? formatValue('Dtdh', this.dtdhData.Susdt) : '加载中...',  // 使用后端实际字段名
        Hdtd: this.dtdhData ? formatValue('Hdtd', this.dtdhData.Usdh) : '加载中...',  // 使用后端实际字段名
        DtdhHdtdDiff: this.dtdhData ? formatValue('DtdhHdtdDiff', this.dtdhData.SusdtUshDiff) : '加载中...'  // 使用后端实际字段名
      }
      const endTime = Date.now()
      this.dtdhDataFetchTime = `DTDH数据刷新花费: ${endTime - startTime}ms`
      this.fetchError = null
    } catch (error) {
      const endTime = Date.now()
      this.dtdhDataFetchTime = `DTDH数据刷新失败: ${endTime - startTime}ms`
      if (error.msg) {
        this.dtdhData = { Msg: error.msg }
        this.fetchError = error.msg
      } else if (error.response?.data?.msg) {
        this.dtdhData = { Msg: error.response.data.msg }
        this.fetchError = error.response.data.msg
      } else {
        this.dtdhData = { Msg: '数据加载失败' }
        this.fetchError = '数据加载失败'
      }
    } finally {
      this.isFetchingDtdhData = false
    }
  }

  async getXYKdy(Dx: string, tokenX: string, tokenY: string): Promise<string> {
    const apiURL = `https://app.bitflow.finance/api/sdk/quote-for-route?tokenXId=${tokenX}&tokenYId=${tokenY}&amount=${Dx}`
    try {
      const res = await fetch(apiURL)
      const result = await res.json()
      // 兼容后端结构
      if (
        result &&
        result.BestRoute &&
        result.BestRoute.SwapData &&
        result.BestRoute.SwapData.Parameters &&
        result.BestRoute.SwapData.Parameters.MinReceived
      ) {
        return result.BestRoute.SwapData.Parameters.MinReceived
      }
      return ''
    } catch (e) {
      return ''
    }
  }

  async fetchDy() {
    const tokenX = 'token-stx'
    const tokenY = 'token-aeusdc'
    try {
      this.tradeDy = await this.getXYKdy(String(this.tradeDx), tokenX, tokenY)
    } catch (e) {
      this.tradeDy = '获取失败'
    }
  }

  handleAmountChange1(value: any) {
    this.xykForm1.amount = value;
  }

  handleFeeChange1(value: any) {
    this.xykForm1.fee = value;
  }

  handleAmountChange2(value: any) {
    this.xykForm2.amount = value;
  }

  handleFeeChange2(value: any) {
    this.xykForm2.fee = value;
  }

  async callXykAutoSell() {
    try {
      const params = {
        amount: this.xykForm1.amount,
        dx: this.xykForm1.dx,
        dy: this.xykForm1.dy,
        su: 's',
        fee: this.xykForm1.fee
      }
      const res = await xykAutoSell(params)
      console.log('xykAutoSell response:', res)
      // 处理返回结果
    } catch (error) {
      console.error('xykAutoSell error:', error)
      // 处理错误
    }
  }

  async callXykAutoBuy() {
    try {
      const params = {
        amount: this.xykForm2.amount,
        dx: this.xykForm2.dx,
        dy: this.xykForm2.dy,
        su: 'b',
        fee: this.xykForm2.fee
      }
      const res = await xykAutoSell(params)
      console.log('xykAutoSell response:', res)
      // 处理返回结果
    } catch (error) {
      console.error('xykAutoSell error:', error)
      // 处理错误
    }
  }

  toggleOtherData() {
    this.showOtherData = !this.showOtherData
    this.$nextTick(() => {
      // Element UI表格会自动处理布局更新
    })
  }

  initLogSSE() {
    try {
      if (this.logEventSource) {
        this.logEventSource.close()
      }

      this.logEventSource = new EventSource('http://192.168.31.100:11000/logs')

      this.logEventSource.onmessage = (e: MessageEvent) => {
        this.handleSSEMessage(e.data)
      }

      this.logEventSource.addEventListener('connection', ((e: Event) => {
        const messageEvent = e as MessageEvent
        this.handleSSEMessage(messageEvent.data)
      }) as EventListener)

      this.logEventSource.onerror = (error) => {
        console.error('SSE连接错误:', error)
        if (this.logEventSource) {
          this.logEventSource.close()
        }
        setTimeout(() => this.initLogSSE(), 3000)
      }

      this.logEventSource.onopen = () => {
        console.log('SSE连接已建立')
      }

    } catch (err) {
      console.error('SSE初始化失败:', err)
    }
  }

  private handleSSEMessage(data: string) {
    try {
      // 尝试解析为JSON
      const jsonData = JSON.parse(data)
      if (typeof jsonData === 'object' && jsonData !== null) {
        if ('count' in jsonData && 'heartbeatCount' in jsonData) {
          this.logConnectionCount = Number(jsonData.count)
          this.logHeartbeatCount = Number(jsonData.heartbeatCount)
          return
        }
      }
    } catch {
      // 处理非JSON格式的消息
      if (data.includes('XYK-')) {
        const txidMatch = data.match(/TxID: (\S+)$/)
        const txid: string = txidMatch?.[1] ?? ''
        const shortTxid = txid ? `${txid.slice(0, 10)}...` : ''
        const mainMessage = data.replace(/TxID: \S+$/, '').trim()

        this.logs.unshift({
          _uid: Date.now() + Math.random(),
          timestamp: this.formatLogTime(new Date()),
          type: 'trade',
          message: mainMessage,
          txidShort: shortTxid,
          fullTxid: txid,
          expanded: false
        })

        if (this.logs.length > 500) {
          this.logs.pop()
        }
      }
    }
  }

  formatLogTime(date: Date) {
    return date.toLocaleTimeString('zh-CN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  toggleLogTxid(idx: number) {
    const pageSize = this.logPageSize
    const filtered = this.logs.filter(log => !log.message.includes('event: heartbeat'))
    const log = filtered[idx]
    if (!log) return
    const realIdx = this.logs.indexOf(log)
    if (realIdx !== -1) {
      this.$set(this.logs[realIdx], 'expanded', !this.logs[realIdx].expanded)
    }
  }

  toggleLogTxidByUid(uid: string) {
    const log = this.logs.find(item => item._uid === uid)
    if (log) log.expanded = !log.expanded
  }
}
</script>

<style scoped>
.log-container {
  max-height: 60vh;
  overflow-y: auto;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  margin: 20px auto;
  width: 98%;
  max-width: 1200px;
}
.log-item {
  padding: 10px 0;
  border-bottom: 1px solid #eee;
  transition: background-color 0.3s ease;
}
.log-item:hover {
  background-color: #f9f9f9;
}
.log-item.connection-log {
  background-color: #f8f9fa;
  opacity: 0.8;
}
.timestamp {
  color: #666;
  font-size: 0.9em;
  margin-right: 10px;
}
.log-content {
  font-size: 1em;
  color: #333;
  font-weight: bold;
}
.log-content.trade {
  color: #2c3e50;
}
.log-content.connection {
  color: #42b983;
  font-style: italic;
}
.txid {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 4px;
  background-color: #f8f9fa;
  transition: all 0.3s ease;
}
.txid.short {
  color: #666;
}
.txid.short:hover {
  background-color: #e9ecef;
}
.txid.full {
  color: #42b983;
}
.info-bar {
  text-align: center;
  margin-bottom: 20px;
  padding: 10px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  width: 98%;
  max-width: 1200px;
  margin: 0 auto 20px;
}
.info-bar small {
  color: #666;
}
.info-bar span {
  margin-left: 20px;
  color: #333;
  font-weight: bold;
}
</style>
