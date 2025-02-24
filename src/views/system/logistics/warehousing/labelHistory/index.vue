<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="标签名称" prop="labelTitle">
        <el-input
          v-model="queryParams.labelTitle"
          placeholder="请输入标签名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="批次编号" prop="lotNo">
        <el-input
          v-model="queryParams.lotNo"
          placeholder="请输入批次编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          size="mini"
          type="primary"
          icon="el-icon-edit"
          @click="handleUpdate"
        >绑定库位</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="historyList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="批次编号" align="center" prop="lotNo" />
      <el-table-column label="标签名称" align="center" prop="labelTitle" />
      <el-table-column label="物料编号" align="center" prop="materialCode" />
      <el-table-column label="单位" align="center" prop="materialUnit" />
      <el-table-column label="初始数量" align="center" prop="materialNum" />
      <el-table-column label="存放库位" align="center" prop="stockLocation" />
      <el-table-column label="入库时间" align="center" prop="inTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.inTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改标签库位绑定对话框 -->
      <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
        <el-form :model="queryParamsWarehouseLocation" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
          <el-form-item>
            <el-button type="primary"  size="mini" icon="el-icon-circle-check" @click="submitForm" >确 定 &nbsp;&nbsp;&nbsp;</el-button>
          </el-form-item>
        </el-form>
        <el-table  :data="warehouseList"   @selection-change="handleSelectionChange1" >
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column label="序号" align="center" type="index" />
          <el-table-column label="上级仓库名称" align="center" prop="topName" />
          <el-table-column label="仓库名称" align="center" prop="parentName" >
          </el-table-column>
          <el-table-column label="库位编号" align="center" prop="warehouseName" >
          </el-table-column>
        </el-table>
        <pagination
          v-show="total1>0"
          :total="total1"
          :page.sync="queryParamsWarehouseLocation.pageNum"
          :limit.sync="queryParamsWarehouseLocation.pageSize"
          @pagination="listWarehouse"
        />
    </el-dialog>
  </div>
</template>

<script>
import { listHistory, getHistory, delHistory, addHistory, updateHistory } from "@/api/system/logistics/warehousing/labelHistory";
import { listWarehouseLocation} from "@/api/system/warehouse";
import {getStatistics } from "@/api/system/webSocket";
export default {
  name: "LabelHistory",
  data() {
    return {
      //多选框选择的标签记录
      currentHistory:[],
      multipleSelection:[],
      multiple2:true,
      warehouseList:[],
      currentDataId:null,
      addFlag:false,
      updateFlag: false,
      deleteFlag:false,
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
      total1: 0,
      // 标签库位绑定表格数据
      historyList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        labelTitle: null,
        lotNo: null,
      },
      queryParamsWarehouseLocation: {
        pageNum: 1,
        pageSize: 10,
        orderType: null,
        createTime: null,
        updateTime: null,
        saleOrderCode: null,
        pickupCode: null,
        status: 0,
        materialCode:null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {

      }
    };
  },
  created() {
    this.getList();
    this.multiple2=true;

  },
  methods: {

    // 多选框选中数据
    handleSelectionChange1(selection) {
      this.multipleSelection =selection;
    },
    //多选框数据校验
    validateTableWarehouseLocation(){
      if(Object.keys(this.multipleSelection).length==0){
        this.$modal.msgError("操作失败,请选择一个库位");
        // this.$modal.msgWarn("操作失败,请选择一个库位");
        return false;
      }else if(this.multipleSelection.length > 1){
        this.$modal.msgError("操作失败,只能选择一个库位");
        return false;
      }else{
        return true;
      }
    },
    validateTable(){
      if(Object.keys(this.currentHistory).length==0){
        this.$modal.msgError("操作失败,请选择要绑定的记录");
        return false;
      }else if (Object.keys(this.currentHistory).length!=0){
        for (let i = 0; i <this.currentHistory.length ; i++) {
          if (this.currentHistory[i].stockLocation !=null&&this.currentHistory[i].stockLocation !=''){
            this.$modal.msgError("操作失败,选择的记录中已有绑定的数据");
            return false;
          }
        }
        return true;
      }
      else {
        return true;
      }
    },
    /** 查询仓库列表 */
    listWarehouse() {
      listWarehouseLocation(this.queryParamsWarehouseLocation).then(response => {
        this.warehouseList =response.rows;
        this.total1 = response.total;
      });
    },
    /** 查询标签库位绑定列表 */
    getList() {
      this.loading = true;
      listHistory(this.queryParams).then(response => {
        this.historyList = response.rows;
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
        labelTitle: null,
        materialCode: null,
        materialUnit: null,
        materialNum: null,
        stockLocation: null,
        inTime: null,
        lotNo: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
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

      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.currentHistory = selection
      // this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.updateFlag=false;
      this.reset();
      this.open = true;
      this.title = "添加标签库位绑定";
    },
    /** 弹出库位选择按钮操作 */
    handleUpdate(row) {
      if(!this.validateTable()){
        return;
      }
      this.reset();
      this.form= this.currentHistory;
      this.listWarehouse();
      this.open=true;
      this.title = "库位列表";
    },
    /** 提交按钮 */
    submitForm() {
      if(!this.validateTableWarehouseLocation()){
        return;
      }
      for (let i = 0; i < this.form.length; i++) {
        this.form[i].stockLocation=this.multipleSelection[0].warehouseName;
        this.form[i].inTime = this.getNowTime();
      }
            updateHistory(this.form).then(response => {
              this.$modal.msgSuccess("绑定成功");
              this.open = false;
              this.getList();
              getStatistics().then(response => {
		        	});
            });
            this.getList();
    },

    /** 导出按钮操作 */
    handleExport() {
      this.download('ccgoy/history/export', {
        ...this.queryParams
      }, `history_${new Date().getTime()}.xlsx`)
    },
    //获取当前时间
    getNowTime() {
      var date = new Date();
      //年 getFullYear()：四位数字返回年份
      var year = date.getFullYear();  //getFullYear()代替getYear()
      //月 getMonth()：0 ~ 11
      var month = date.getMonth() + 1;
      //日 getDate()：(1 ~ 31)
      var day = date.getDate();
      //时 getHours()：(0 ~ 23)
      var hour = date.getHours();
      //分 getMinutes()： (0 ~ 59)
      var minute = date.getMinutes();
      //秒 getSeconds()：(0 ~ 59)
      var second = date.getSeconds();

      var time =  year + '-' + this.addZero(month) + '-' + this.addZero(day) + ' ' + this.addZero(hour) + ':' + this.addZero(minute) + ':' + this.addZero(second);
      return time;
    },
    addZero(s) {
      return s < 10 ? ('0' + s) : s;
    },
  }
};
</script>
