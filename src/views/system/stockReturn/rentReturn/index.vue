<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="退货单NO" prop="stockReturnCode">
        <el-input
          v-model="queryParams.stockReturnCode"
          placeholder="请输入退货单NO"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
        >新增租赁退货单</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain icon="el-icon-download"
          size="mini"
          disabled
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="returnList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center"   :show-overflow-tooltip="true"/> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="租赁退货单NO" align="center" prop="stockReturnCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.stockReturnCode }}</a>
        </template>
        </el-table-column>
      <el-table-column label="租赁订单NO" align="center" prop="srcOrderCode" />
      <el-table-column label="退货单位" align="center" prop="srcCustomer" />
      <el-table-column label="收货单位" align="center" prop="targetCustomer" />
      <el-table-column label="退货日期" align="center" prop="returnTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.returnTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="退货原因" align="center" prop="returnCause" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.stock_return" :value="scope.row.returnCause" />
        </template>
        </el-table-column>
      <el-table-column label="租赁退货单描述" align="center" prop="returnDesc" />
      <el-table-column label="制单人" align="center" prop="createBy"  :show-overflow-tooltip="true"/>
      <el-table-column label="制单时间" align="center" prop="createTime"  :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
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
      <!-- 添加或修改退货管理对话框 -->
      <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm">生成租赁退货单</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="租赁退货单NO" prop="stockReturnCode" label-width="120px">
              <el-input v-model="form.stockReturnCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="租赁订单NO " prop="srcOrderCode" label-width="120px">
              <el-input v-model="form.srcOrderCode" placeholder="租赁订单NO" style="width:100%" :disabled="disabled"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="企业名称" prop="srcCustomer" label-width="120px">
              <el-select v-model="form.srcCustomer" clearable placeholder="请选择企业" filterable style="width:100%" :disabled="disabled" @change="getmultiple3">
                <el-option v-for="(item) in customerList" :label="item.customerCode" :key="item.customerCode" :value="item.customerCode"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="退货原因 " prop="returnCause" label-width="120px">
              <el-select v-model="form.returnCause"  clearable style="width:100%" :disabled="disabled">
                <el-option
                  v-for="dict in dict.type.stock_return"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="业务类型" prop="busiType" label-width="120px">
              <el-select v-model="form.busiType"  disabled clearable style="width:100%">
                <el-option
                  v-for="dict in dict.type.stock_return_type"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="退货日期" prop="returnTime" label-width="120px" >
              <el-date-picker clearable v-model="form.returnTime" type="date" value-format="yyyy-MM-dd"  :disabled="disabled"
                placeholder="请选择退货日期" style="width:100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="制单人 " prop="createBy" label-width="120px">
              <el-input v-model="form.createBy" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="描述" prop="returnDesc" label-width="120px">
              <el-input v-model="form.returnDesc" placeholder="请输入内容" resize="none" style="width:100%" :disabled="disabled"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini"
              @click="handleAddMaterial" v-if="addFlag" :disabled="multiple3">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()" v-if="addFlag"
              :disabled="multiple1">删除物料</el-button>
            <el-divider style="margin: 0px;" ></el-divider>
          </el-col>
        </el-row>
        <el-table border :data="form.returnList1" v-loading="loadingDetail" height="300" @selection-change="handMaterial1" >
          <el-table-column type="selection" label="序号" width="50" align="center" />
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"
            :show-overflow-tooltip="true" />
            <el-table-column label="库存数量" align="center" key="stockNum" prop="stockNum" :show-overflow-tooltip="true" width="100px"     v-if="addFlag">
          </el-table-column>
          <el-table-column label="退货数量" align="center" key="returnNum" prop="returnNum" :show-overflow-tooltip="true"  >
            <template slot-scope="scope">
              <el-input v-model="scope.row.returnNum" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')"  :disabled="disabled"
                placeholder="请输入整数" maxLength = '10' required />
            </template>
          </el-table-column>
          <el-table-column label="所属库位" align="center" key="srcLocation" prop="srcLocation" width="300px"
            :show-overflow-tooltip="true">
          </el-table-column>
          <el-table-column label="备注" align="center" key="returnDesc" prop="returnDesc"  :show-overflow-tooltip="true" >
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.returnDesc" type="text" size="small"  placeholder="请填写备注" required  :disabled="disabled"/>
                </template>
              </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>
    <!-- 新增页面添加物料按钮弹出框 -->
    <el-dialog center :title="titleMaterial" :visible.sync="openMaterial" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelMaterial" @submit.native.prevent>
      <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check"
            :disabled="multiple2">确 定 </el-button>
        </el-form-item>
        <el-form-item label="物料名称:" prop="materialName">
          <el-input v-model="queryParamsMaterialCode.materialName" placeholder="物料NO/物料名称" clearable
            @keyup.enter.native="handleQueryMaterial" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="materialList" v-loading="loadingTable" @selection-change="handMaterial2" height="520" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" label="序号" width="50" align="center" :reserve-selection="true" />
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification"
            :show-overflow-tooltip="true" />
            <el-table-column label="库存数量" align="center" key="stockNum" prop="stockNum" :show-overflow-tooltip="true" width="100px">
          </el-table-column>
            <el-table-column label="所属库位" align="center" key="srcLocation" prop="srcLocation" width="300px"
            :show-overflow-tooltip="true">
          </el-table-column>
      </el-table>

      <pagination v-show="totalMaterial > 0" :total="totalMaterial" :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize" @pagination="handleSelectionChangeMaterial" />
      </el-dialog>
  </div>
</template>

<script>
import { listReturn, getReturn, delReturn, addReturn, updateReturn ,getRentNo} from "@/api/system/stockReturn/return";
import { listCustomerList} from "@/api/system/customer";
import {SelectionChangeMaterial}from "@/api/system/stockManage/move";
import {getStatistics } from "@/api/system/webSocket";
export default {
  name: "RentReturn",
  dicts: ['stock_return','stock_return_type'],
  data() {
    return {
      disabled:false,
      materialList: [],
      //新增页面添加物料弹出库总条数
      totalMaterial: 0,
      // 是否显示新增页面添加物料弹出层
      openMaterial: false,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 非多个禁用
      multiple3: true,
      multiple2: true,
      multiple1: true,
      loadingTable: true,
      loadingDetail: true,
      addFlag: false,
      customerList:[],
      dateRange: [],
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
      // 退货管理表格数据
      returnList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        stockReturnCode: null,
        srcOrderCode: null,
        busiType: null,
        srcCustomer: null,
        targetCustomer: null,
        returnCause: null,
        returnDesc: null,
        returnTime: null,
        status: 2,
        companyId: null
      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        customerCode: null,
        customerName: null,
        materialCode: null,
        materialName: null,
        customerType: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        stockReturnCode: [
          { required: true, message: "租赁退货单号不能为空", trigger: "blur" }
        ],
        srcCustomer: [
          { required: true, message: "请选择企业", trigger: "blur" }
        ],
        returnCause: [
          { required: true, message: "请选择退货原因", trigger: "blur" }
        ],
        busiType: [
          { required: true, message: "请选择业务类型", trigger: "blur" }
        ],
        returnTime: [
          { required: true, message: "请选择退货日期", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getrowkeys(row) {
    return row.id
},
    /** 查询退货管理列表 */
    getList() {
      this.loading = true;
      listReturn(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        for(let a= 0;a<response.rows.length;a++){
          response.rows[a].srcCustomer="("+response.rows[a].srcCustomer+")"+response.rows[a].customerName;
        }
        this.returnList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.multiple3=true;
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        stockReturnCode: null,
        srcOrderCode: null,
        busiType: null,
        srcCustomer: null,
        targetCustomer: null,
        returnCause: null,
        returnDesc: null,
        returnTime: null,
        status: "2",//静态租赁退货单
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        multipleSelection:[],
        multipleSelection2:[],
        returnList1:[],
        customerCode:null,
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
      this.dateRange = [];
      this.resetForm("queryForm");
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
      this.disabled=false;
      this.addFlag = true;
      this.reset();
      this.handgeReturnNo();
      this.getCustomerList();
      this.form.busiType='jtzlth';
      this.open = true;
      this.title = "租赁退货单";
      this.loadingDetail = true;
      this.loadingDetail = false;
    },


    //新增页面的所有方法
    //回显下一个会生成的订单编号和制单人
    handgeReturnNo() {
      this.form.stockReturnCode = '自动生成';
      // getRentNo().then(response => {
      //   this.form.stockReturnCode = response.data.stockReturnCode;
      //   this.form.createBy = response.data.createBy;
      // });
    },
    //回显退货单位下拉框
    getCustomerList() {
      listCustomerList().then(response => {
        let c = [];
        for (let a = 0; a < response.data.length; a++) {
          response.data[a].customerCode = "(" + response.data[a].customerCode + ")" + response.data[a].customerName;
          if (response.data[a].customerType != "gys") {
            c.push(response.data[a]);
          }
        }
        this.customerList = c;
      });
    },
    //新增页面表格数据多选框内容
    handMaterial1(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
    },
    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.form.returnList1.filter((v) => this.form.multipleSelection.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("操作成功");
      this.form.returnList1 = newArr;
      this.loadingDetail = false;
    },
    //新增页面添加物料操作按钮
    handleAddMaterial() {

      this.handleSelectionChangeMaterial();
    },
    //验证新增页面弹出库表格数据完整性
    validateTableData2() {
      if (this.form.returnList1.length == 0) {
        this.$modal.msgError("操作失败,不能没有物料数据");
        return false;
      } else {
        for (var i = 0; i < this.form.returnList1.length; i++) {
          if (this.form.returnList1[i].returnNum == null || this.form.returnList1[i].returnNum == '') {
            this.$modal.msgError("操作失败,请填写退货数量");
            return false;
          }
          if(parseInt(this.form.returnList1[i].stockNum)<parseInt(this.form.returnList1[i].returnNum)){
          this.$modal.msgError("操作失败,库存数量小于退货数量");
          return false;
        }
        let idex1 = null;
        let idex2 = null;
        for (var c = 0; c< this.form.returnList1[i].srcLocation.length; c++) {
        if ( this.form.returnList1[i].srcLocation[c] == ')') {
          idex2 = c;
        }
        if ( this.form.returnList1[i].srcLocation[c] == '(') {
          idex1 = c;
        }
      }
      this.form.returnList1[i].srcLocation= this.form.returnList1[i].srcLocation.slice(idex1+1, idex2);
        }
      }
      let index = null;
      for (var i = 0; i < this.form.srcCustomer.length; i++) {
        if (this.form.srcCustomer[i] == ')') {
          index = i;
        }
      }
      this.form.srcCustomer = this.form.srcCustomer.slice(1, index);
      return true;
    },

      //选择包材商才能点击添加按钮
      getmultiple3(){
      let a=this.form.srcCustomer;

       if(a!=''&&a!=null ){
          this.multiple3=false;
        }else{
          this.multiple3=true;
        }
        if(this.form.returnList1.length!=0){
          this.form.returnList1=[];
        }

    },

//新增弹出库所有方法
    //取消
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.materialList=[];
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    //新增页面添加物料按钮表格数据多选框状态改变
    handMaterial2(selection) {
      this.form.multipleSelection2 = selection;
      this.multiple2 = !selection.length
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      var ids = [];
      for (var i = 0; i < this.form.returnList1.length; i++) {
        ids.push(this.form.returnList1[i].id)
      }
      this.queryParamsMaterialCode.ids = ids + '';
      let index = null;
            for (var i = 0; i < this.form.srcCustomer.length; i++) {
              if (this.form.srcCustomer[i] == ')') {
                index = i;
              }
            }
      this.queryParamsMaterialCode.customerCode=this.form.srcCustomer.slice(1, index)
      this.loadingTable = true;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        for(let a =0;a<response.rows.length;a++){
          this.materialList[a].stockNum=response.rows[a].stockNum;
          this.materialList[a].srcLocation=response.rows[a].topName+"/"+response.rows[a].parentName+"("  +response.rows[a].stockLocation+")";
        }

        this.totalMaterial = response.total;
        this.loadingTable = false;
        this.openMaterial = true;
      this.titleMaterial = "添加物料";
      });
    },

    //查询新增页面添加物料按钮表格搜索
    handleQueryMaterial() {
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialName = "";
      this.handleQueryMaterial();
    },
    /** 新增页面添加物料按钮表格确定按钮 */
    submitFormMaterial() {
      for (var i = 0; i < this.form.multipleSelection2.length; i++) {
        this.form.returnList1.push(this.form.multipleSelection2[i]);

      }
      this.$modal.msgSuccess("添加物料成功");
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.form.multipleSelection2 = [];
      this.openMaterial = false;
    },






    /** 修改按钮操作 */
    handleUpdate(row) {
      this.disabled=true;
      this.addFlag = false;
      this.reset();
      const id = row.id || this.ids
      this.form.id=id;
      getReturn(this.form).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "租赁退货单详情";
        this.loadingDetail = true;
        this.form.returnList1 = response.data.tbStockReturnDetail;
        for(let a =0;a< response.data.tbStockReturnDetail.length;a++){
          response.data.tbStockReturnDetail[a].srcLocation =response.data.tbStockReturnDetail[a].topName+"/"+response.data.tbStockReturnDetail[a].parentName+"("+response.data.tbStockReturnDetail[a].srcLocation+")"
          }
        this.form.srcCustomer= "("+response.data.srcCustomer+")"+response.data.customerName;
        this.loadingDetail = false;
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateReturn(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
              getStatistics().then(response => {
		      	  });
            });
          } else {
            if (!this.validateTableData2()) {
              return;
            }
            addReturn(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
              getStatistics().then(response => {
		      	});
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除退货管理编号为"' + ids + '"的数据项？').then(function() {
        return delReturn(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('ccgoy/return/export', {
        ...this.queryParams
      }, `return_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
