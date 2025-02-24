<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">

      <el-form-item label="采购订单NO" prop="refTableCode" label-width="80px">
        <el-input
        style="width: 150px;"
          v-model="queryParams.refTableCode"
          placeholder="请输入采购订单NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="入库单号" prop="stockInCode">
        <el-input
        style="width: 150px;"
          v-model="queryParams.stockInCode"
          placeholder="请输入入库单号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="入库时间" prop="inTime">
        <el-date-picker clearable
        style="width: 150px;"
          v-model="queryParams.inTime"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择入库时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 220px"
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
        >新增</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="stockinList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="采购单NO" align="center" prop="refTableCode" />
      <el-table-column label="入库单号" align="center" prop="stockInCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.stockInCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="入库类型" align="center" prop="inType" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_stock_in_type" :value="scope.row.inType"/>
        </template>
      </el-table-column>
      <el-table-column label="存放库位" align="center" prop="inLocation" />
      <el-table-column label="入库时间" align="center" prop="inTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.inTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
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

    <!--------------------------------------------- 添加或修改其他入库单管理对话框 -------------------------------------------------------------------------->
    <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading ="disOrde">生成入库单</el-button>
<!--          <el-button v-if="updateFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>-->
<!--          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>-->
          <el-button  type="primary" icon="el-icon-printer" size="mini" key="1" disabled>打印</el-button>
          <el-button  type="primary" icon="el-icon-download" size="mini" key="2" disabled>导出</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="open = false">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="入库单NO" prop="stockInCode" label-width="120px">
              <el-input v-model="form.stockInCode" placeholder="入库单NO" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到货来源" prop="inType" label-width="120px">
              <el-select style="width: 100%"
                         v-model="form.inType"
                         placeholder="请选择到货来源"
                         clearable
                         @change="handleSelectionChangeinType"
              >
                <el-option
                  v-for="dict in filteredStockInType"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="采购单NO" prop="refTableCode" label-width="120px">
              <el-select v-model="form.refTableCode"  placeholder="请选择采购单NO" style="width: 100%" filterable @change="handleSelectionChangeOrderCode">
                <el-option
                  v-for="item in refTableRCodeList"
                  :label="item"
                  :key="item"
                  :value="item"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户NO" prop="customerCode" label-width="120px">
              <el-input v-model="form.customerCode" placeholder="请先选择客户NO" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="默认库位" prop="inLocation" label-width="120px">
              <el-input v-model="form.inLocation" placeholder="请输入默认库位" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入库时间" prop="inTime" label-width="120px">
              <el-date-picker clearable
                              style="width: 100%"
                              v-model="form.inTime"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择到达时间">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="备注描述" prop="billDesc" label-width="120px" >
              <el-input v-model="form.billDesc" type="text" placeholder="请输入" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制单人" prop="createBy" label-width="120px">
              <el-input v-model="form.createBy"  style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">

            <el-table border :data="form.saleList" v-loading="loadingTable" :key="tableKey"   height="300">
              <el-table-column type="selection" width="50" align="center" />
              <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true"  width="150"/>
              <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" />
              <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" width="160"/>
              <!--              <el-table-column label="单位" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <!--              <el-table-column label="库存" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <el-table-column label="采购数量" align="center" key="purchaseNum" prop="purchaseNum"  :show-overflow-tooltip="true" width="100" />
              <el-table-column v-if="showOrNot" label="已入数量" align="center" key="stockinZonNum" prop="stockinZonNum"  :show-overflow-tooltip="true" width="100" />
              <el-table-column label="本次入库" align="center" key="inNum" prop="inNum"  :show-overflow-tooltip="true" width="100" >
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.inNum" type="text" size="small"
                              oninput="value=value.replace(/^(0+)|[^\d]+/g,'')" placeholder="请输入库数量" required  />
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center" key="remark" prop="remark"  :show-overflow-tooltip="true" width="100">
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.remark" type="text" size="small"  placeholder="备注说明" required  />
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
	import {getStatistics } from "@/api/system/webSocket";
import { listStockin, getStockin, delStockin, addStockin, updateStockin ,getStockinCodeAndCreate,getStockinDetails} from "@/api/system/logistics/warehousing/stockin";
import { listNotVehicleOrderList, upPurchaseOrderStatus } from '@/api/system/purchase/order'
import {
  getArrivalCodeAndCreate,
  getArrivalDetails,
  getOrderDetailList,
  getOrderDetailList2
} from '@/api/system/logistics/warehousing/arrival'
  import {releaseClash, verifyClash} from "../../../../../api/system/utils/utilsController";

export default {
  name: "Stockin",
  dicts: ['tb_stock_in_type'],
  data() {
    return {
      redisClashKey: 'logistics_warehouseing_otherstockein',//用于验证单据被多个用户并发操作
      currBusiBillCode: '',//当前选择的业务单据号
      releaseBusiBillCode: '',//要释放的业务单据号
      clashedBusiBillCode: '',//检查到的已冲突的单据号

      filteredStockInType: [],
      currentDataId:null,
      addFlag:false,
      updateFlag: false,
      deleteFlag:false,
      openMaterial:false,
      loadingTable:true,
      loadingTable3:true,
      showOrNot:true,
      multipleSelection:[],
      multipleSelection2:[],
      //申购总量list
      zonNumList:[],
      disOrde: false,
      //关联表NO列表
      refTableRCodeList:[],
      //已经添加过的关联表订单CODE列表
      inStockinrefTableCodeList:[],
      //客户存放list
      customerList:[],
      //客户Name存放list
      customerNameList:[],
      //客户CODE和Name组合存放list
      customerCodeAndNameList:[],
      //客户CODE存放list
      customerCodeList:[],
      //表格刷新key
      tableKey: 0,
      // 日期范围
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
      // 其他入库表格数据
      stockinList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        stockInCode: null,
        inType: null,
        refTableCode: null,
        inTime: null,
        createTime: null,
        // 开始与结束日期的值
        dateRange: [],
      },
      //查询采购订单表CODE
      queryParamsOrder: {
        orderStatus:'shtg',
        purchaseType:null,
      },
      // 表单参数
      form: {
        // 新增弹框下面表格的数据
        saleList: [],
      },
      // 表单校验
      rules: {
        inType: [
          { required: true, message: "请选择到货来源", trigger: "blur" }
        ],
        refTableCode: [
          { required: true, message: "请选择到采购单号NO", trigger: "blur" }
        ],
        inTime: [
          { required: true, message: "请选择入库时间", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  destroyed() {
    this.releaseClash();
  },
  methods: {
    fitlterStockinType(){
      this.filteredStockInType = this.dict.type.tb_stock_in_type.filter(item => {
        return item.value != 'qtrk';
      });
    },
    //通过customerCode查询表格数据
    async handleSelectionChangeOrderCode(val){
      //释放上一个单据
      this.releaseClash(this.releaseBusiBillCode);
      let verifyFlag = await this.verifyClashMth(val);
      //
      if(!verifyFlag){
        //清空表格数据
        this.form.saleList = []
        //禁止选择
        this.currBusiBillCode = null;
        this.form.refTableCode = null;
        return ;
      }

      let index;
      for(let i=0;i<this.refTableRCodeList.length;i++){
        if(val==this.refTableRCodeList[i]){
          index = i;
          break;
        }
      }
      this.form.customerCode = this.customerCodeAndNameList[index];
      const orderCode = val;
      getOrderDetailList2(orderCode).then(response => {
        this.form.saleList = response.data;
        for (let i=0;i<this.form.saleList;i++){
          this.form.saleList[i].inNum = null;
        }
        this.loadingTable = false;
        this.tableKey = Math.random();
        this.$forceUpdate();
      });
    },
    //选择入库类型后操作
    handleSelectionChangeinType(val){
      //释放表单冲突
      this.releaseClash();
      this.refTableRCodeList=[];
      this.form.refTableCode=null;
      this.queryParamsOrder = {
        purchaseType : val,
        orderStatus: 'shtg',
      }
      listNotVehicleOrderList(this.queryParamsOrder).then(response => {
          this.customerCodeAndNameList=[];
          for(let i = 0; i<response.data.length; i++){
            this.refTableRCodeList.push(response.data[i].purchaseOrderCode);
            this.customerList.push(response.data[i].tbCustomer);
            this.customerCodeList.push(response.data[i].tbCustomer.customerCode);
            this.customerCodeAndNameList.push(response.data[i].tbCustomer.customerCode +'('+ response.data[i].tbCustomer.customerName +')');
          }
        });


        this.refTableRCodeList=[];
        this.form.customerCode=null;
        this.form.refTableCode=null;
        this.form.saleList=[];
        this.$forceUpdate();

    },
    /** 查询其他入库列表 */
    getList() {
      this.loading = true;
      listStockin(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.stockinList = response.rows;
        for (let i = 0;i<response.rows.length;i++){
          this.inStockinrefTableCodeList.push(response.rows[i].refTableCode);
        }
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.releaseClash();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        stockInCode: null,
        inType: null,
        refTableName: null,
        refTableCode: null,
        inUserid: null,
        inLocation: null,
        inTime: null,
        billStatus: "0",
        billDesc: null,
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
      this.fitlterStockinType();
      this.addFlag=true;
      this.showOrNot=true;
      this.updateFlag=false;
      this.deleteFlag=false;
      this.reset();
      this.refTableRCodeList=[];
      this.open = true;
      this.title = "非载具入库";
      this.form.stockInCode = "自动生成";
      this.form.inLocation="GDZC.01.01";
      // getStockinCodeAndCreate().then(response => {
      //   this.form.stockInCode = response.data.stockInCode;
      //   this.form.createBy = response.data.createBy;
      //   this.form.inLocation= '固定资产库位';
      // });
      this.loadingTable=false;

    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.addFlag=false;
      this.showOrNot=false;
      this.updateFlag=true;
      this.deleteFlag=true;
      let code = row.stockInCode;
      const id = row.id || this.ids
      this.currentDataId = id;
      getStockin(id).then(response => {
        this.form = response.data;
        this.form.inLocation="GDZC.01.01";
        this.open = true;
        this.title = "查看详情";
        let orderCode = this.form.refTableCode;
        this.form.customerCode = response.data.customerCode + '' + response.data.customerName;
        getOrderDetailList2(orderCode).then(response => {
          this.zonNumList = response.data;
        });
        getStockinDetails(code).then(response =>{
          this.form.saleList = response.data;
          for (let i=0;i<this.zonNumList.length;i++){
            this.form.saleList[i].purchaseNum = this.zonNumList[i].purchaseNum;
          }
          this.$forceUpdate();
          this.open = true;
          this.title = "查看详情";
          this.loadingTable=false;
        })
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      if(!this.validateTableDataTop()){
        this.disOrde = false;
        return;
      }
      if (this.form.saleList.length>0){
        for (let i = 0; i < this.form.saleList.length; i++) {

          if (!this.form.saleList[i].inNum){
            this.$set(this.form.saleList[i],"inNum",0);
          }
        }
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          let a = 0;
          let b = 0;
          for (let i = 0; i < this.form.saleList.length; i++) {
            a = a + parseInt(this.form.saleList[i].purchaseNum ) ;
            b = b + parseInt(this.form.saleList[i].stockinZonNum ) +parseInt( this.form.saleList[i].inNum) ;
          }
          if (this.form.id != null) {
            updateStockin(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
              if (a === b){
                let params = {
                  sourceType: 'gdzccg',
                  billCode: this.form.refTableCode,
                }
                upPurchaseOrderStatus(params).then(response => {
                  // this.$modal.msgSuccess("已自动修改本采购订单状态为“采购完成”");
                  this.disOrde = false;
                }).catch(msgError =>{
                  this.disOrde = false;
                });
              }
            }).catch(msgError =>{
              this.disOrde = false;
            });
          } else {
            addStockin(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.disOrde = false;
              this.open = false;
              this.getList();

              if (a === b){
                let params = {
                  sourceType: 'gdzccg',
                  billCode: this.form.refTableCode,
                }
                upPurchaseOrderStatus(params).then(response => {
                  // this.$modal.msgSuccess("已自动修改本采购订单状态为“采购完成”");
                  this.disOrde = false;
                }).catch(msgError =>{
                  this.disOrde = false;
                });
              }

              getStatistics().then(response => {
			        }).catch(msgError =>{
                this.disOrde = false;
              });
            }).catch(msgError =>{
              this.disOrde = false;
            });
          }
        }else{
          this.disOrde = false;
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除？').then(function() {
        return delStockin(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('ccgoy/stockin/export', {
        ...this.queryParams
      }, `stockin_${new Date().getTime()}.xlsx`)
    },
    //新增时数据校验
    validateTableDataTop(){
      if (this.form.saleList!=null) {
        let c = 0;
        for(let i=0;i<this.form.saleList.length;i++){
          // if(typeof(this.form.saleList[i].inNum) == 'undefined'){
          //   this.$modal.msgError("操作失败!请填写本次入库数量");
          //   return false;
          // }
          c = c + parseInt(this.form.saleList[i].inNum);

          this.form.saleList[i].purchaseNum = this.form.saleList[i].purchaseNum - 0;
          this.form.saleList[i].stockinZonNum = this.form.saleList[i].stockinZonNum - 0;
          this.form.saleList[i].inNum = this.form.saleList[i].inNum - 0;
          if (this.form.saleList[i].purchaseNum <this.form.saleList[i].stockinZonNum + this.form.saleList[i].inNum){
            this.$modal.msgError("操作失败!总和超过采购数量");
            return false;
          }
        }
        if (c == 0){
          this.$modal.msgError("操作失败!本次到货总数为0");
          return false;
        }
        return true;
      }else {
        this.$modal.msgError("操作失败!物料详情不能为空！");
        return false;
      }
    },






    /**
     * 释放冲突单据号
     * @param releaseBusiBillCode 要释放的单据号
     */
    releaseClash(releaseBusiBillCode) {
      //验证单据冲突
      let releaseCode = releaseBusiBillCode==null?this.currBusiBillCode:releaseBusiBillCode;
      if(releaseCode===null || releaseCode==='' || releaseCode===undefined || this.clashedBusiBillCode === releaseCode){
        return ;
      }
      let verifyClashParams = {
        redisClashKey: this.redisClashKey,
        busiBillCode: releaseCode
      }
      releaseClash(verifyClashParams).then(response => {
      })
    },

    /**
     * 验证冲突单据号
     * @param busiBillCode  要验证的单据号
     * @returns {Promise<boolean>}
     */
    async verifyClashMth(busiBillCode){
      let verifyFlag = false
      if(busiBillCode===null || busiBillCode==='' || busiBillCode===undefined){
        return verifyFlag;
      }
      //验证单据冲突
      this.currBusiBillCode = busiBillCode
      let verifyClashParams = {
        redisClashKey: this.redisClashKey,
        busiBillCode : busiBillCode
      }
      await verifyClash(verifyClashParams).then(response => {
        verifyFlag = true
        this.clashedBusiBillCode = '';
      }).catch(error => {
        verifyFlag = false
        this.clashedBusiBillCode = busiBillCode;
      });
      return verifyFlag
    }



  }
};
</script>
