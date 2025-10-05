<h2 style="margin-bottom: 15px; color: #1890FF; border-left: 4px solid #1890FF; padding-left: 10px;">
XYK 交易平台1
</h2>
<el-table :data="tableData" style="width: 100%">
<el-table-column prop="amount" label="金额">
  <template slot-scope="{row}">
    <div class="input-with-select">
      <el-input v-model="row.amount" size="small" />
      <el-select v-model="row.amount" size="small" popper-class="select-dropdown">
        <el-option v-for="value in [1000, 2000, 3000]" :key="value" :label="value" :value="value" />
      </el-select>
    </div>
  </template>
</el-table-column>
<el-table-column prop="fee" label="费率">
  <template slot-scope="{row}">
    <div class="input-with-select">
      <el-input v-model="row.fee" size="small" />
      <el-select v-model="row.fee" size="small" popper-class="select-dropdown">
        <el-option v-for="value in [1.15, 2.11, 5.1]" :key="value" :label="value" :value="value" />
      </el-select>
    </div>
  </template>
</el-table-column>
</el-table>

</```
<style scoped>
.app-container {
  padding: 20px;
}
.input-with-select {
  position: relative;
  display: inline-block;
  width: 100%;
}
.input-with-select .el-input {
  padding-right: 30px;
  border-radius: 4px 0 0 4px;
}
.input-with-select .el-select {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 30px;
  border-radius: 0 4px 4px 0;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
}
.input-with-select .el-select .el-select__caret {
  transform: rotate(0deg);
  transition: transform 0.3s;
}
.input-with-select .el-select.is-focus .el-select__caret {
  transform: rotate(180deg);
}
.select-dropdown {
  z-index: 9999;
}
</style>
<script setup lang="ts">
</script>
