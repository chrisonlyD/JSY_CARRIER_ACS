<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">


      <el-form-item label="物料名称/编号" prop="materialCode" label-width="90px">
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料名称/编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="存货地点" prop="topName">
        <el-input
          v-model="queryParams.topName"
          placeholder="请输入存货地点"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item> -->
  
       <el-form-item label="存货地点" prop="topName"  >
              <el-cascader v-model="queryParams.topName"
                           style="width: 200px"
                           placeholder="请选择存货地点"
                           :options="kwList"
                           :show-all-levels="false"
                           :props="{value: 'warehouseName' , label: 'warehouseName', checkStrictly: true}"
                           filterable ></el-cascader>
       </el-form-item>

       <el-form-item label="库位编号" prop="warehouseName">
        <el-input
          v-model="queryParams.warehouseName"
          placeholder="请输入库位编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>

      <el-form-item label="时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          
        >导出</el-button>
      </el-form-item>
    </el-form>



    <el-table v-loading="loading" :data="historyList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="物料编号" align="center" prop="materialCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.materialCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="物料名称" align="center" prop="materialName" min-width="200px"/>
      <el-table-column label="存货地点" align="center" prop="topName" />
      <el-table-column label="存货库位" align="center" prop="warehouseName" />
      <el-table-column label="初始数量" align="center" prop="srcNum" width="130"/>
      <el-table-column label="入库数量" align="center" prop="operationNum1" width="130"/>
      <el-table-column label="出库数量" align="center" prop="operationNum2" width="130"/>
      <el-table-column label="移出数量" align="center" prop="operationNum3" width="130"/>
      <el-table-column label="移入数量" align="center" prop="operationNum4" width="130" />
      <el-table-column label="结存数量" align="center" prop="resultNum" width="130"/>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改物料移动记录管理对话框 -->
      <el-dialog center :title="title" :visible.sync="open"  width="65%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-printer" size="mini" key="1" disabled>打印</el-button>
          <el-button  type="primary" icon="el-icon-download" size="mini" key="2" disabled>数据导出</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="物料编码" prop="materialCode" label-width="120px">
              <el-input v-model="form.materialCode" placeholder="物料编码" style="width:100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="物料名称" prop="materialName" label-width="120px">
              <el-input v-model="form.materialName" placeholder="物料名称"  style="width:100%"  disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="存货库位" prop="warehouseName" label-width="120px">
              <el-input v-model="form.warehouseName" placeholder="存货库位" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="初期数量" prop="srcNum" label-width="120px">
              <el-input v-model="form.srcNum" placeholder="初期数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="入库数量" prop="operationNum1" label-width="120px">
              <el-input v-model="form.operationNum1" placeholder="入库数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出库数量" prop="operationNum2" label-width="120px">
              <el-input v-model="form.operationNum2" placeholder="出库数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="结存数量" prop="resultNum" label-width="120px">
              <el-input v-model="form.resultNum" placeholder="出库数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="移入数量" prop="operationNum3" label-width="120px">
              <el-input v-model="form.operationNum3" placeholder="移入数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="移出数量" prop="operationNum4" label-width="120px">
              <el-input v-model="form.operationNum4" placeholder="移出数量" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>

        </el-row>

        <el-row>
          <el-col :span="24">
            <el-table border :data="form.saleList" v-loading="loadingTable" :key="tableKey"  height="300">
              <el-table-column label="序号" align="center" type="index" />
              <el-table-column label="日期" align="center" key="createTimeYearMonthDay" prop="createTimeYearMonthDay" :show-overflow-tooltip="true"  min-width="70px"/>
              <el-table-column label="凭证" align="center" key="operationCode" prop="operationCode" :show-overflow-tooltip="true"  min-width="70px"/>
              <el-table-column label="当前数量" align="center" key="srcNum" prop="srcNum" :show-overflow-tooltip="true" min-width="40px"/>
              <el-table-column label="出入库操作类型" align="center" key="operationType" prop="operationType" :show-overflow-tooltip="true"  min-width="60px"/>
              <el-table-column label="操作数量" align="center" key="operationNum" prop="operationNum" :show-overflow-tooltip="true"  min-width="40px"/>
              <el-table-column label="结果数量" align="center" key="resultNum" prop="resultNum" :show-overflow-tooltip="true" min-width="40px"/>
              <!--              <el-table-column label="单位" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <!--              <el-table-column label="库存" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <el-table-column label="制单人" align="center" key="createBy" prop="createBy"  :show-overflow-tooltip="true" min-width="40px" />
              <el-table-column label="操作时间" align="center" key="createTime" prop="createTime"  :show-overflow-tooltip="true" min-width="70px" />
            </el-table>
            <pagination
      v-show="total1>0"
      :total="total1"
      :page.sync="queryParamsSaleList.pageNum"
      :limit.sync="queryParamsSaleList.pageSize"
      @pagination="gethist"
    />

          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { listHistory, getHistory,getHistorySaleList, delHistory, addHistory, updateHistory } from "@/api/system/logistics/warehousing/history";
import {getWarehouse11} from "@/api/system/warehouse";
export default {
  name: "History",
  data() {
    return {
       // 库房数据
       kwList: [],
      //当前的History
      currentHistory: [],
      //修改界面，下面表格刷新key
      tableKey: 0,
      //修改界面，下面表格加载转圈
      loadingTable:true,
      // 日期范围
      dateRange: [],
      // 日期范围
      dateRange2: [],
      total1:0,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 物料移动记录管理表格数据
      historyList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        materialCode: null,
        topName: [],
        // 开始与结束日期的值
        dateRange: [],
        warehouseName:null
      },
      queryParamsSaleList: {
         pageNum: 1,
         pageSize: 10,
        materialCode: null,
        operationLocation: null,
        // 开始与结束日期的值
        dateRange2: [],
        warehouseName:null
      },
      // 表单参数
      form: {
        // 新增弹框下面表格的数据
        saleList: [],
      },
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
    this.getWarehouse();
  },
  methods: {
    /** 查询物料移动记录管理列表 */
    getList() {
      this.loading = true;
      if( this.queryParams.topName.length==1){
        this.queryParams.topName=this.queryParams.topName[0]
      }
      if( this.queryParams.topName.length==2){
        this.queryParams.topName=this.queryParams.topName[1]
      }
      listHistory(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        
        this.dateRange2 = this.dateRange;
        this.queryParamsSaleList.dateRange2 = this.queryParams.dateRange;
        this.historyList = response.rows;
        if (this.historyList!=null){
          for (let i = 0; i < this.historyList.length; i++) {
            if (this.historyList[i].operationNum1==null){
              this.historyList[i].operationNum1 = 0;
            }
            if (this.historyList[i].operationNum2==null){
              this.historyList[i].operationNum2 = 0;
            }
            if (this.historyList[i].operationNum3==null){
              this.historyList[i].operationNum3 = 0;
            }
            if (this.historyList[i].operationNum4==null){
              this.historyList[i].operationNum4 = 0;
            }
            if (this.historyList[i].srcNum==null){
              this.historyList[i].srcNum = 0;
            }
            if (this.historyList[i].resultNum==null){
              this.historyList[i].resultNum = 0;
            }
          }
        }
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        operationCode: null,
        operationTable: null,
        materialCode: null,
        srcNum: null,
        operationNum: null,
        resultNum: null,
        operationType: null,
        operationLocation: null,
        operationDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        warehouseName:null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.dateRange = [];
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加物料移动记录管理";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.form.materialCode = row.materialCode;
      this.form.materialName = row.materialName;
      this.form.warehouseName = row.warehouseName;
      this.form.srcNum = row.srcNum;
      this.form.operationNum1 = row.operationNum1;
      this.form.operationNum2 = row.operationNum2;
      this.form.operationNum3 = row.operationNum3;
      this.form.operationNum4 = row.operationNum4;
      this.form.resultNum = row.resultNum;
      this.queryParamsSaleList.materialCode = row.materialCode;
      this.queryParamsSaleList.warehouseName = row.warehouseName;
      getHistorySaleList(this.addDateRange(this.queryParamsSaleList, this.dateRange2)).then(response => {
        this.form.saleList = response.rows;
        this.total1 = response.total;
        if (this.form.saleList !=null){
          for (let i = 0; i <this.form.saleList.length ; i++) {
            if (this.form.saleList[i].operationType ==1){
              this.form.saleList[i].operationType = "入库";
            }
            if (this.form.saleList[i].operationType ==2){
              this.form.saleList[i].operationType = "出库";
            }
            if (this.form.saleList[i].operationType ==3){
              this.form.saleList[i].operationType = "移动出库";
            }
            if (this.form.saleList[i].operationType ==4){
              this.form.saleList[i].operationType = "移动入库";
            }
          }
        }
        this.open = true;
        this.title = "物料移动记录";
      });
      this.loadingTable = false;
      this.tableKey = Math.random();
    },
    gethist(){
      getHistorySaleList(this.addDateRange(this.queryParamsSaleList, this.dateRange2)).then(response => {
        this.form.saleList = response.rows;
        this.total1 = response.total;
        if (this.form.saleList !=null){
          for (let i = 0; i <this.form.saleList.length ; i++) {
            if (this.form.saleList[i].operationType ==1){
              this.form.saleList[i].operationType = "物料入库";
            }
            if (this.form.saleList[i].operationType ==2){
              this.form.saleList[i].operationType = "物料出库";
            }
            if (this.form.saleList[i].operationType ==3){
              this.form.saleList[i].operationType = "移动出库";
            }
            if (this.form.saleList[i].operationType ==4){
              this.form.saleList[i].operationType = "移动入库";
            }
          }
        }
        this.loadingTable = false;
      this.tableKey = Math.random();
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateHistory(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addHistory(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除？').then(function() {
        return delHistory(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('/system/history/export', {
        ...this.queryParams
      }, `导出库存明细报表_${new Date().getTime()}.xlsx`)
    },

    //仓库树
       getWarehouse() {
        getWarehouse11(this.queryParams).then(response => {
   
           let arr=[];
        for(let a=0;response.rows.length>a;a++){
            if(response.rows[a].warehouseName=='共丰泸州库房'){
                arr.push(response.rows[a]);
            }
        }
        for(let a=0;response.rows.length>a;a++){
            if(response.rows[a].warehouseName=='泸州老窖'){
                arr.push(response.rows[a]);
            }
        }
        for(let a=0;response.rows.length>a;a++){
            if(response.rows[a].warehouseName!='泸州老窖' && response.rows[a].warehouseName!='共丰泸州库房' ){
                arr.push(response.rows[a]);
            }
        }
        this.kwList = this.handleTree(arr, "id");
 
      });
    },


  }
};
</script>
