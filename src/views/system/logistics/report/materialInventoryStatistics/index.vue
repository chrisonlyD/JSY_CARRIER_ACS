<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="物料NO" prop="materialCode" label-width="80px">
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料NO/物料名称"
          clearable
          @keyup.enter.native="queryReportData"
        />
      </el-form-item>
      <el-form-item label="库存位置" prop="kucunPostion" label-width="80px">
        <el-select v-model="queryParams.kucunPostion" placeholder="请选择库存位置/仓库名称" @change="switchBcsKeyword">
          <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="包材商" prop="header_bcs_name" label-width="60px" v-show="bcsKeyword">
        <el-input
          v-model="header_bcs_name"
          placeholder="请输入包材商名称"
          clearable
          @keyup.enter.native="queryReportData"
        />
      </el-form-item>
      <el-form-item label="日期">
        <el-date-picker
          v-model="tjDate"
          type="date"
          format="yyyy-MM-dd"
          value-format="yyyy-MM-dd"
          placeholder="选择日期">
        </el-date-picker>
      </el-form-item>

      <el-form-item>
        <el-button :loading="submitBtnFlag" type="primary" icon="el-icon-search" size="mini" @click="queryReportData">搜索</el-button>
        <el-button :loading="resetBtnFlag" icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <!-- <el-button icon="el-icon-refresh" size="mini" @click="importStock">导入库存数据</el-button> -->
        <el-button
          :loading="exportBtnFlag"
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-form-item>
    </el-form>
    <!-- 总计all-->
    <div v-show="queryParams.kucunPostion === 'all'">
      <el-table v-loading="loading" :data="dynamic_data_all" :row-key="getrowkeys" border highlight-current-row>
        <template v-for="(item,key) in headers_all">
          <el-table-column :key="key" v-if="(item.headerName === '物料编码' || item.headerName === '物料名称')" fixed="left" :label="item.headerName" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?280:'')" />
          <el-table-column :key="key" v-if="(item.headerName != '物料编码' && item.headerName != '物料名称')" :label="item.headerName" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?280:'')" />
        </template>
<!--        <el-table-column v-for="(item,key) in headers_all" :key="key" :label="item.headerName" v-if="(item.headerName === '物料编码' || item.headerName === '物料名称')" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?250:'')" />-->
      </el-table>
      <pagination
        v-show="total_all>0"
        :total="total_all"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getDynamicTableDataList"
      />
    </div>
    <div v-show="queryParams.kucunPostion === 'jc'">
      <!-- jc-->
      <el-table v-loading="loading" :data="dynamic_data_jc" :row-key="getrowkeys" border highlight-current-row>
        <template v-for="(item,key) in headers_jc">
          <el-table-column :key="key" v-if="(item.headerName === '物料编码' || item.headerName === '物料名称')" fixed="left" :label="item.headerName" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?280:'')" />
          <el-table-column :key="key" v-if="(item.headerName != '物料编码' && item.headerName != '物料名称')" :label="item.headerName" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?280:'')" />
        </template>
<!--        <el-table-column v-for="(item,key) in headers_jc" :key="key" :label="item.headerName" :fixed="(item.headerName === '物料编码' || item.headerName === '物料名称')?'left':''" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?250:'')" />-->
      </el-table>
      <pagination
        v-show="total_jc>0"
        :total="total_jc"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getDynamicTableDataList"
      />
    </div>
    <div v-show="queryParams.kucunPostion === 'bcs'">
      <!-- bcs-->
      <el-table v-loading="loading" :data="dynamic_data_bcs" :row-key="getrowkeys" border highlight-current-row>
        <template v-for="(item,key) in headers_bcs">
          <el-table-column :key="key" v-if="(item.headerName === '物料编码' || item.headerName === '物料名称')" fixed="left" :label="item.headerName" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?280:'')" />
          <el-table-column :key="key" v-if="(item.headerName != '物料编码' && item.headerName != '物料名称')" :label="item.headerName" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?280:'')" />
        </template>
<!--        <el-table-column v-for="(item,key) in headers_bcs" :key="key" :label="item.headerName" :fixed="(item.headerName === '物料编码' || item.headerName === '物料名称')?'left':''" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?250:'')" />-->
      </el-table>
      <pagination
        v-show="total_bcs>0"
        :total="total_bcs"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getDynamicTableDataList"
      />
    </div>

    <div v-show="queryParams.kucunPostion === 'gf'">
      <!-- gf-->
      <el-table v-loading="loading" :data="dynamic_data_gf" :row-key="getrowkeys" border highlight-current-row>
        <template v-for="(item,key) in headers_gf">
          <el-table-column :key="key" v-if="(item.headerName === '物料编码' || item.headerName === '物料名称')" fixed="left" :label="item.headerName" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?280:'')" />
          <el-table-column :key="key" v-if="(item.headerName != '物料编码' && item.headerName != '物料名称')" :label="item.headerName" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?280:'')" />
        </template>
<!--        <el-table-column v-for="(item,key) in headers_gf" :key="key" :label="item.headerName" :fixed="(item.headerName === '物料编码' || item.headerName === '物料名称')?'left':''" :align="(item.headerName === '物料名称')?'left':'center'" :prop="item.headerName" :width="(item.headerName === '物料编码'?150:'') || (item.headerName === '物料名称' ?250:'')" />-->
      </el-table>
      <pagination
        v-show="total_gf>0"
        :total="total_gf"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getDynamicTableDataList"
      />
    </div>
  </div>
</template>

<script>
// import { listStock12, getStock, delStock, addStock, updateStock,importStock,queryDynamicHeaders,queryDynamicTableData} from "@/api/system/logistics/report/stock";
import {listStock12, getStock, delStock, addStock, updateStock,importStock,queryDynamicHeaders,queryDynamicTableData} from "../../../../../api/system/logistics/report/stock";

export default {
  name: "MaterialInventoryStatistics",
  data() {
    return {
      //点击搜索按钮标识
      submitBtnFlag: false,
      resetBtnFlag: false,
      exportBtnFlag: false,
      // 显示搜索条件
      showSearch: true,
      options: [{
        value: 'gf',
        label: '共缘库存'
      }, {
        value: 'bcs',
        label: '包材商库存'
      }, {
        value: 'jc',
        label: '今世缘库存'
      }, {
        value: 'all',
        label: '汇总库存'
      }],
      // 日期
      tjDate: null,
      bcsKeyword:false,
      total_gf: 0,
      total_bcs: 0,
      total_jc: 0,
      total_all: 0,
      // 遮罩层
      loading: true,
      // 总条数
      total: 0,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        materialCode: '',
        kucunPostion: 'all'//jc酒厂,bcs包材商,gf共丰,all汇总
      },
      header_bcs_name: '',
      headers_gf:[],
      dynamic_data_gf:[],
      headers_bcs:[],
      headers_bcs_copy:[],
      dynamic_data_bcs:[],
      headers_jc:[],
      dynamic_data_jc:[],
      headers_all:[],
      dynamic_data_all:[],
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getHeaderList('jc');
    this.getHeaderList('bcs');
    this.getHeaderList('gf');
    this.getHeaderList('all');
  },
  methods: {
    getrowkeys(row) {
      return row.id
    },
    getHeaderList(kucunPostion){
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        materialCode: '',
        kucunPostion: kucunPostion//jc酒厂,bcs包材商,gf共丰,all汇总
      }
      queryDynamicHeaders(this.queryParams).then(response => {
        let headerList = response.data;
        if(kucunPostion === 'jc'){
          this.headers_jc = headerList;
        }else if(kucunPostion === 'bcs'){
          this.headers_bcs = headerList;
          this.headers_bcs_copy = headerList;
        }else if(kucunPostion === 'gf'){
          this.headers_gf = headerList;
        }else if(kucunPostion === 'all'){
          this.headers_all = headerList;
        }
        this.loading = false;
      });
    },
    queryReportData(){
      this.queryParams.pageNum = 1 ;
      if(this.header_bcs_name !== ''){
        this.headers_bcs = [];
        this.headers_bcs.push({headerName: '物料编码'});
        this.headers_bcs.push({headerName: '物料名称'});
        for(let i=0;i<this.headers_bcs_copy.length;i++){
          let rowHeaderBcsName = this.headers_bcs_copy[i].headerName
          if(rowHeaderBcsName.includes(this.header_bcs_name)){
            this.headers_bcs.push({headerName: rowHeaderBcsName});
          }
        }
        // this.headers_bcs.push({headerName: '总计库存'});
      }else{
        this.headers_bcs = this.headers_bcs_copy;
      }
      this.getDynamicTableDataList()
    },
    getDynamicTableDataList(){
      this.submitBtnFlag = true;
      this.loading = true;
      let currPostion = this.queryParams.kucunPostion;
      this.queryParams = {
        pageNum: this.queryParams.pageNum,
        pageSize: this.queryParams.pageSize,
        materialCode: this.queryParams.materialCode,
        kucunPostion: this.queryParams.kucunPostion,//jc酒厂,bcs包材商,gf共丰,all汇总
        tjDate: this.tjDate
      }
      queryDynamicTableData(this.queryParams).then(response => {
        let headerList = response.data;
        if(currPostion==='jc'){
          this.dynamic_data_jc = headerList;
          this.total_jc = response.total;
        }else if(currPostion==='bcs'){
          this.dynamic_data_bcs = headerList;
          this.total_bcs = response.total;
        }else if(currPostion==='gf'){
          this.dynamic_data_gf = headerList;
          this.total_gf = response.total;
        }else if(currPostion==='all'){
          this.dynamic_data_all = headerList;
          this.total_all = response.total;
        }
        this.resetBtnFlag = false;
        this.submitBtnFlag = false;
        this.loading = false;
      }).catch(error => {
        this.resetBtnFlag = false;
        this.submitBtnFlag = false;
        this.loading = false;
      });
    },
    switchBcsKeyword(){
      if(this.queryParams.kucunPostion === 'bcs'){
        this.bcsKeyword = true;
      }else{
        this.bcsKeyword = false;
      }
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.reset();
      this.resetForm("queryForm");
      this.queryParams.pageNum = 1;
      this.queryParams.pageSize = 10;
      this.queryParams.kucunPostion = 'all';
      this.queryParams.materialCode= '';
      this.tjDate = '';
      this.header_bcs_name = '';
      this.getDynamicTableDataList();
      this.loading = false;
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        materialCode: null,
        materialName: null,
        stockLocation: null,
        locationStatus: "0",
        stockNum: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
    },
    /** 导出按钮操作 */
    handleExport() {
       if(this.queryParams.kucunPostion==''){
         this.$modal.msgError("请选择库存位置")
       }else{
         let exportQueryParams = {...this.queryParams}
         exportQueryParams.pageNum = 1;
         exportQueryParams.pageSize = 10000;
         exportQueryParams.tjDate = this.tjDate;
         let currPostion = this.queryParams.kucunPostion;
         if(currPostion==='jc'){
           exportQueryParams.reportFileName = "酒企";
         }else if(currPostion==='bcs'){
           exportQueryParams.reportFileName = "包材商";
         }else if(currPostion==='gf'){
           exportQueryParams.reportFileName = "共丰";
         }else if(currPostion==='all'){
           exportQueryParams.reportFileName = "汇总";
         }
         this.download('system/stock/inventoryExport', exportQueryParams, `实时库存数据_${exportQueryParams.reportFileName+new Date().getTime()}.xlsx`)
       }

    }

  }
};
</script>
